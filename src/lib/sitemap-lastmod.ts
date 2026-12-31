import fs from 'node:fs';
import path from 'node:path';
import type { SitemapItem } from '@astrojs/sitemap';
import yaml from 'yaml';

const FOLDER_SLUG_REGEX = /^\d{4}-\d{2}-\d{2}-([a-z0-9]+(?:-[a-z0-9]+)*)$/;
const DEFAULT_ARCHIVE_PAGE_SIZE = 12;

export interface SitemapArticleMeta {
  readonly slug: string;
  readonly category: string;
  readonly pubDate: Date;
  readonly updatedDate?: Date;
  readonly draft: boolean;
}

function parseDateValue(value: unknown): Date | undefined {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }
  const date = value instanceof Date ? value : new Date(String(value));
  return Number.isNaN(date.getTime()) ? undefined : date;
}

function effectiveArticleDate(article: SitemapArticleMeta): Date {
  if (
    article.updatedDate &&
    article.updatedDate.getTime() > article.pubDate.getTime()
  ) {
    return article.updatedDate;
  }
  return article.pubDate;
}

function maxDate(current: Date | undefined, candidate: Date): Date {
  if (!current || candidate.getTime() > current.getTime()) {
    return candidate;
  }
  return current;
}

export function buildSitemapLastmodMap(
  articles: readonly SitemapArticleMeta[],
  options?: { readonly archivePageSize?: number },
): Map<string, string> {
  const archivePageSize = options?.archivePageSize ?? DEFAULT_ARCHIVE_PAGE_SIZE;
  const published = articles
    .filter((article) => !article.draft)
    .sort((a, b) => {
      const diff = b.pubDate.getTime() - a.pubDate.getTime();
      if (diff !== 0) {
        return diff;
      }
      return a.slug.localeCompare(b.slug, 'en');
    });

  const lastmodByPath = new Map<string, string>();
  if (published.length === 0) {
    return lastmodByPath;
  }

  let latestOverall: Date | undefined;
  const latestByCategory = new Map<string, Date>();

  for (const article of published) {
    const effective = effectiveArticleDate(article);
    lastmodByPath.set(`/articulos/${article.slug}/`, effective.toISOString());

    latestOverall = maxDate(latestOverall, effective);
    latestByCategory.set(
      article.category,
      maxDate(latestByCategory.get(article.category), effective),
    );
  }

  if (latestOverall) {
    lastmodByPath.set('/', latestOverall.toISOString());
  }

  for (const [category, date] of latestByCategory.entries()) {
    lastmodByPath.set(`/categorias/${category}/`, date.toISOString());
  }

  for (let offset = 0; offset < published.length; offset += archivePageSize) {
    const pageNumber = Math.floor(offset / archivePageSize) + 1;
    const slice = published.slice(offset, offset + archivePageSize);
    let latestInPage: Date | undefined;

    for (const article of slice) {
      latestInPage = maxDate(latestInPage, effectiveArticleDate(article));
    }

    if (latestInPage) {
      const archivePath = pageNumber === 1 ? '/archivo/' : `/archivo/${pageNumber}/`;
      lastmodByPath.set(archivePath, latestInPage.toISOString());
    }
  }

  return lastmodByPath;
}

export function loadSitemapLastmodMap(
  contentDir = path.resolve(process.cwd(), 'src/content/articulos'),
  options?: { readonly archivePageSize?: number },
): Map<string, string> {
  if (!fs.existsSync(contentDir)) {
    return new Map();
  }

  const articles: SitemapArticleMeta[] = [];

  for (const entry of fs.readdirSync(contentDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) {
      continue;
    }

    const slugMatch = FOLDER_SLUG_REGEX.exec(entry.name);
    if (!slugMatch?.[1]) {
      continue;
    }

    const mdPath = path.join(contentDir, entry.name, 'index.md');
    if (!fs.existsSync(mdPath)) {
      continue;
    }

    const raw = fs.readFileSync(mdPath, 'utf8');
    const fmMatch = /^---\r?\n([\s\S]*?)\r?\n---/.exec(raw);
    if (!fmMatch?.[1]) {
      continue;
    }

    const data = yaml.parse(fmMatch[1]) as Record<string, unknown> | null;
    if (!data || typeof data !== 'object') {
      continue;
    }

    const pubDate = parseDateValue(data.pubDate);
    const category = typeof data.category === 'string' ? data.category.trim() : '';
    if (!pubDate || !category) {
      continue;
    }

    articles.push({
      slug: slugMatch[1],
      category,
      pubDate,
      updatedDate: parseDateValue(data.updatedDate),
      draft: data.draft !== false,
    });
  }

  return buildSitemapLastmodMap(articles, options);
}

export function createSitemapSerializer(
  options?: {
    readonly lastmodByPathname?: ReadonlyMap<string, string>;
    readonly contentDir?: string;
    readonly archivePageSize?: number;
  },
): (item: SitemapItem) => SitemapItem {
  let cache = options?.lastmodByPathname;

  return (item: SitemapItem): SitemapItem => {
    if (!cache) {
      cache = loadSitemapLastmodMap(options?.contentDir, {
        archivePageSize: options?.archivePageSize,
      });
    }

    let pathname: string;
    try {
      pathname = new URL(item.url).pathname;
    } catch {
      return item;
    }

    const lastmod = cache.get(pathname);
    return lastmod ? { ...item, lastmod } : item;
  };
}
