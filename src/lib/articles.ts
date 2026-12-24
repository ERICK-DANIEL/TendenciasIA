import type { CollectionEntry } from 'astro:content';
import { CATEGORIES, PINNED_CATEGORIES, SITE } from '@data/site';
import { CATEGORY_VALUES, type CategoryKey } from '@lib/content-schema';

export interface ArticleLike {
  readonly id: string;
  readonly data: {
    readonly title: string;
    readonly description: string;
    readonly pubDate: Date;
    readonly updatedDate?: Date;
    readonly category: CategoryKey;
    readonly tags: readonly string[];
    readonly draft: boolean;
  };
}

export interface ActiveCategory {
  readonly key: CategoryKey;
  readonly label: string;
  readonly heading: string;
  readonly seoTitle: string;
  readonly description: string;
  readonly count: number;
}

const spanishDateFormatter = new Intl.DateTimeFormat(SITE.locale, {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: SITE.timeZone,
});

const spanishMonthFormatter = new Intl.DateTimeFormat(SITE.locale, {
  month: 'long',
  timeZone: SITE.timeZone,
});

const localDatePartsFormatter = new Intl.DateTimeFormat('en-CA', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  timeZone: SITE.timeZone,
});

const IEEE_MONTHS_ES = [
  'ene.',
  'feb.',
  'mar.',
  'abr.',
  'may.',
  'jun.',
  'jul.',
  'ago.',
  'sep.',
  'oct.',
  'nov.',
  'dic.',
] as const;

function getLocalDateParts(date: Date | string): {
  year: number;
  monthIndex: number;
  day: number;
  isoDate: string;
} {
  const parsed = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error(`Fecha inválida recibida: "${String(date)}"`);
  }

  const parts = localDatePartsFormatter.formatToParts(parsed);
  const yearStr = parts.find((p) => p.type === 'year')?.value ?? '1970';
  const monthStr = parts.find((p) => p.type === 'month')?.value ?? '01';
  const dayStr = parts.find((p) => p.type === 'day')?.value ?? '01';

  return {
    year: Number(yearStr),
    monthIndex: Number(monthStr) - 1,
    day: Number(dayStr),
    isoDate: `${yearStr}-${monthStr}-${dayStr}`,
  };
}

export function formatIsoDate(date: Date | string): string {
  return getLocalDateParts(date).isoDate;
}

export function formatSpanishDate(date: Date | string): string {
  const parsed = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error(`Fecha inválida recibida en formatSpanishDate: "${String(date)}"`);
  }
  return spanishDateFormatter.format(parsed);
}

export interface CitationInput {
  readonly slug: string;
  readonly title: string;
  readonly pubDate: Date | string;
  readonly url: string;
  readonly author?: string;
  readonly siteTitle?: string;
}

export function formatApaCitation({
  title,
  pubDate,
  url,
  author = SITE.author,
  siteTitle = SITE.title,
}: CitationInput): string {
  const parsed = pubDate instanceof Date ? pubDate : new Date(pubDate);
  const { year, day } = getLocalDateParts(parsed);
  const month = spanishMonthFormatter.format(parsed);
  const cleanTitle = title.trim().replace(/\.$/, '');
  return `${author} (${year}, ${day} de ${month}). ${cleanTitle}. ${siteTitle}. ${url}`;
}

export function formatIeeeCitation({
  title,
  pubDate,
  url,
  author = SITE.author,
  siteTitle = SITE.title,
}: CitationInput): string {
  const parsed = pubDate instanceof Date ? pubDate : new Date(pubDate);
  const { year, monthIndex, day } = getLocalDateParts(parsed);
  const month = IEEE_MONTHS_ES[monthIndex] ?? 'ene.';
  const cleanTitle = title.trim().replace(/\.$/, '');
  const cleanAuthor = author.trim();

  return `${cleanAuthor}, "${cleanTitle}," ${siteTitle}, ${day} ${month} ${year}. [En línea]. Disponible en: ${url}`;
}

export function filterAndSortPublished<T extends ArticleLike>(
  entries: readonly T[],
  includeDrafts = false,
): T[] {
  return entries
    .filter((entry) => includeDrafts || !entry.data.draft)
    .sort((a, b) => {
      const diff = b.data.pubDate.getTime() - a.data.pubDate.getTime();
      if (diff !== 0) {
        return diff;
      }
      return a.id.localeCompare(b.id, 'en');
    });
}

export function computeActiveCategories<T extends ArticleLike>(
  entries: readonly T[],
): ActiveCategory[] {
  return computeVisibleCategories(entries, []);
}

export function computeVisibleCategories<T extends ArticleLike>(
  entries: readonly T[],
  pinnedKeys: readonly CategoryKey[] = PINNED_CATEGORIES,
): ActiveCategory[] {
  const counts = new Map<CategoryKey, number>();
  const pinned = new Set<CategoryKey>(pinnedKeys);

  for (const entry of entries) {
    const key = entry.data.category;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  const visible: ActiveCategory[] = [];
  for (const key of CATEGORY_VALUES) {
    const count = counts.get(key) ?? 0;
    if (count > 0 || pinned.has(key)) {
      visible.push({
        key,
        label: CATEGORIES[key].label,
        heading: CATEGORIES[key].heading,
        seoTitle: CATEGORIES[key].seoTitle,
        description: CATEGORIES[key].description,
        count,
      });
    }
  }

  return visible;
}

export function getRelatedArticles<T extends ArticleLike>(
  entries: readonly T[],
  current: T,
  limit = 3,
): T[] {
  if (limit <= 0) {
    return [];
  }

  const currentTags = new Set(current.data.tags);

  const scored = entries
    .filter((entry) => entry.id !== current.id)
    .map((entry) => {
      let score = 0;
      if (entry.data.category === current.data.category) {
        score += 3;
      }
      for (const tag of entry.data.tags) {
        if (currentTags.has(tag)) {
          score += 2;
        }
      }
      return { entry, score };
    })
    .sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score;
      }
      const dateDiff = b.entry.data.pubDate.getTime() - a.entry.data.pubDate.getTime();
      if (dateDiff !== 0) {
        return dateDiff;
      }
      return a.entry.id.localeCompare(b.entry.id, 'en');
    });

  return scored.slice(0, limit).map((item) => item.entry);
}

export interface HomeCategorySection<T extends ArticleLike> {
  readonly category: ActiveCategory;
  readonly articles: T[];
}

export interface HomeLayoutData<T extends ArticleLike> {
  readonly featured: T | undefined;
  readonly recentRail: T[];
  readonly categorySections: HomeCategorySection<T>[];
  readonly visibleArticles: T[];
  readonly totalArticles: number;
  readonly hasArchiveOverflow: boolean;
}

export function buildHomeLayoutData<T extends ArticleLike>(
  articles: readonly T[],
  categories: readonly ActiveCategory[],
  options?: {
    readonly railCount?: number;
    readonly perCategoryLimit?: number;
  },
): HomeLayoutData<T> {
  const railCount = options?.railCount ?? 4;
  const perCategoryLimit = options?.perCategoryLimit ?? 3;

  const [featured, ...rest] = articles;
  const recentRail = rest.slice(0, railCount);

  const dispatchIds = new Set<string>();
  if (featured) {
    dispatchIds.add(featured.id);
  }
  for (const item of recentRail) {
    dispatchIds.add(item.id);
  }

  const categorySections: HomeCategorySection<T>[] = [];
  const visibleMap = new Map<string, T>();

  if (featured) {
    visibleMap.set(featured.id, featured);
  }
  for (const item of recentRail) {
    visibleMap.set(item.id, item);
  }

  for (const category of categories) {
    if (category.count === 0) {
      continue;
    }

    const inCategory = articles.filter((a) => a.data.category === category.key);
    const freshInCategory = inCategory.filter((a) => !dispatchIds.has(a.id));

    // Prefer articles not already displayed in the top dispatch; if every article
    // in this category is currently in the rail, fall back to non-featured ones
    // so the category section remains represented.
    const chosen = (
      freshInCategory.length > 0
        ? freshInCategory
        : inCategory.filter((a) => a.id !== featured?.id)
    ).slice(0, perCategoryLimit);

    if (chosen.length === 0) {
      continue;
    }

    categorySections.push({
      category,
      articles: chosen,
    });

    for (const item of chosen) {
      if (!visibleMap.has(item.id)) {
        visibleMap.set(item.id, item);
      }
    }
  }

  const visibleArticles = Array.from(visibleMap.values());

  return {
    featured,
    recentRail,
    categorySections,
    visibleArticles,
    totalArticles: articles.length,
    hasArchiveOverflow: visibleArticles.length < articles.length,
  };
}

export async function getPublishedArticles(options?: {
  includeDrafts?: boolean;
}): Promise<CollectionEntry<'articulos'>[]> {
  const { getCollection } = await import('astro:content');
  const entries = await getCollection('articulos');
  const allowDrafts = import.meta.env.PROD
    ? false
    : (options?.includeDrafts ?? import.meta.env.DEV);
  return filterAndSortPublished(entries, allowDrafts);
}

export async function getActiveCategories(options?: {
  includeDrafts?: boolean;
}): Promise<ActiveCategory[]> {
  const articles = await getPublishedArticles(options);
  return computeActiveCategories(articles);
}

export async function getVisibleCategories(options?: {
  includeDrafts?: boolean;
  pinnedKeys?: readonly CategoryKey[];
}): Promise<ActiveCategory[]> {
  const articles = await getPublishedArticles(options);
  return computeVisibleCategories(articles, options?.pinnedKeys);
}
