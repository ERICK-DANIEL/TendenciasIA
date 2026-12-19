import { SITE } from '@data/site';

export const ORG_ID = `${SITE.url}/#organization`;
export const AUTHOR_ID = `${SITE.url}/#editorial-team`;
export const WEBSITE_ID = `${SITE.url}/#website`;
export const LOGO_ID = `${SITE.url}/#logo`;

export interface BreadcrumbItem {
  readonly name: string;
  readonly url: string;
}

function getSocialProfiles(): string[] {
  return [SITE.social.x, SITE.social.tiktok].filter(
    (value): value is string => Boolean(value),
  );
}

export function buildOrganizationNode(): Record<string, unknown> {
  const sameAs = getSocialProfiles();

  return {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: SITE.title,
    url: `${SITE.url}/`,
    logo: {
      '@type': 'ImageObject',
      '@id': LOGO_ID,
      url: `${SITE.url}/og/default.png`,
      width: 1200,
      height: 630,
    },
    publishingPrinciples: `${SITE.url}/acerca/#criterio-editorial`,
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

export function buildAuthorNode(): Record<string, unknown> {
  return {
    '@type': 'Organization',
    '@id': AUTHOR_ID,
    name: SITE.author,
    url: `${SITE.url}/acerca/`,
    parentOrganization: { '@id': ORG_ID },
  };
}

export function buildWebsiteNode(): Record<string, unknown> {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: SITE.title,
    description: SITE.description,
    url: `${SITE.url}/`,
    inLanguage: SITE.locale,
    publisher: { '@id': ORG_ID },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE.url}/?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildBreadcrumbNode(
  pageUrl: string,
  items: readonly BreadcrumbItem[],
): Record<string, unknown> {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${pageUrl}#breadcrumb`,
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function buildHomeSchema(
  items: readonly { title: string; url: string }[],
): Record<string, unknown> {
  const pageUrl = `${SITE.url}/`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildOrganizationNode(),
      buildWebsiteNode(),
      {
        '@type': 'CollectionPage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name: SITE.title,
        description: SITE.description,
        inLanguage: SITE.locale,
        isPartOf: { '@id': WEBSITE_ID },
        about: { '@id': ORG_ID },
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: items.map((item, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: item.title,
            url: item.url,
          })),
        },
      },
    ],
  };
}

export function buildCategorySchema(options: {
  pageUrl: string;
  heading: string;
  description: string;
  items: readonly { title: string; url: string }[];
}): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildOrganizationNode(),
      buildWebsiteNode(),
      buildBreadcrumbNode(options.pageUrl, [
        { name: 'Inicio', url: `${SITE.url}/` },
        { name: options.heading, url: options.pageUrl },
      ]),
      {
        '@type': 'CollectionPage',
        '@id': `${options.pageUrl}#webpage`,
        url: options.pageUrl,
        name: options.heading,
        description: options.description,
        inLanguage: SITE.locale,
        isPartOf: { '@id': WEBSITE_ID },
        publisher: { '@id': ORG_ID },
        breadcrumb: { '@id': `${options.pageUrl}#breadcrumb` },
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: options.items.map((item, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: item.title,
            url: item.url,
          })),
        },
      },
    ],
  };
}

export function buildArticleSchema(options: {
  canonicalUrl: string;
  title: string;
  description: string;
  pubDate: Date;
  updatedDate?: Date;
  categoryLabel: string;
  categoryUrl: string;
  tags: readonly string[];
  ogImageUrl: string;
  citations: readonly string[];
}): Record<string, unknown> {
  const publishedIso = options.pubDate.toISOString();
  const modifiedIso = (options.updatedDate ?? options.pubDate).toISOString();

  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildOrganizationNode(),
      buildAuthorNode(),
      buildWebsiteNode(),
      buildBreadcrumbNode(options.canonicalUrl, [
        { name: 'Inicio', url: `${SITE.url}/` },
        { name: options.categoryLabel, url: options.categoryUrl },
        { name: options.title, url: options.canonicalUrl },
      ]),
      {
        '@type': 'BlogPosting',
        '@id': `${options.canonicalUrl}#article`,
        headline: options.title,
        description: options.description,
        inLanguage: SITE.locale,
        datePublished: publishedIso,
        dateModified: modifiedIso,
        articleSection: options.categoryLabel,
        keywords: options.tags.join(', '),
        image: {
          '@type': 'ImageObject',
          url: options.ogImageUrl,
          width: 1200,
          height: 630,
        },
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': options.canonicalUrl,
        },
        isPartOf: { '@id': WEBSITE_ID },
        author: { '@id': AUTHOR_ID },
        editor: { '@id': AUTHOR_ID },
        publisher: { '@id': ORG_ID },
        ...(options.citations.length > 0 ? { citation: options.citations } : {}),
      },
    ],
  };
}

export function buildStaticPageSchema(options: {
  pageUrl: string;
  type: 'AboutPage' | 'WebPage';
  name: string;
  breadcrumbName: string;
  description: string;
  datePublished: string;
  dateModified: string;
}): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildOrganizationNode(),
      buildAuthorNode(),
      buildWebsiteNode(),
      buildBreadcrumbNode(options.pageUrl, [
        { name: 'Inicio', url: `${SITE.url}/` },
        { name: options.breadcrumbName, url: options.pageUrl },
      ]),
      {
        '@type': options.type,
        '@id': `${options.pageUrl}#webpage`,
        url: options.pageUrl,
        name: options.name,
        description: options.description,
        inLanguage: SITE.locale,
        datePublished: options.datePublished,
        dateModified: options.dateModified,
        isPartOf: { '@id': WEBSITE_ID },
        author: { '@id': AUTHOR_ID },
        publisher: { '@id': ORG_ID },
        breadcrumb: { '@id': `${options.pageUrl}#breadcrumb` },
      },
    ],
  };
}
