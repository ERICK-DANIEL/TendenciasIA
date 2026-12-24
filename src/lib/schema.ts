import { SITE } from '@data/site';

export const ORG_ID = `${SITE.url}/#organization`;
export const AUTHOR_ID = `${SITE.url}/#author`;
export const WEBSITE_ID = `${SITE.url}/#website`;
export const LOGO_ID = `${SITE.url}/#logo`;

export interface BreadcrumbItem {
  readonly name: string;
  readonly url: string;
}

function getOrganizationProfiles(): string[] {
  return [SITE.social.x, SITE.social.repo, SITE.social.tiktok].filter(
    (value): value is string => Boolean(value),
  );
}

function getAuthorProfiles(): string[] {
  return [
    SITE.authorProfile.github,
    SITE.authorProfile.linkedin,
    SITE.social.x,
  ].filter((value): value is string => Boolean(value));
}

export function buildOrganizationNode(): Record<string, unknown> {
  const sameAs = getOrganizationProfiles();

  return {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: SITE.title,
    url: `${SITE.url}/`,
    email: SITE.authorProfile.email,
    founder: { '@id': AUTHOR_ID },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'editorial',
      email: SITE.authorProfile.email,
      availableLanguage: ['es'],
    },
    logo: {
      '@type': 'ImageObject',
      '@id': LOGO_ID,
      url: `${SITE.url}/apple-touch-icon.png`,
      width: 180,
      height: 180,
    },
    publishingPrinciples: `${SITE.url}/acerca/#criterio-editorial`,
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

export function buildAuthorNode(): Record<string, unknown> {
  const sameAs = getAuthorProfiles();

  return {
    '@type': 'Person',
    '@id': AUTHOR_ID,
    name: SITE.authorProfile.name,
    jobTitle: SITE.authorProfile.jobTitle,
    description: SITE.authorProfile.bio,
    url: `${SITE.url}/acerca/#autor`,
    email: `mailto:${SITE.authorProfile.email}`,
    alumniOf: {
      '@type': 'CollegeOrUniversity',
      name: SITE.authorProfile.affiliation,
    },
    worksFor: { '@id': ORG_ID },
    knowsAbout: [...SITE.authorProfile.knowsAbout],
    ...(sameAs.length > 0 ? { sameAs } : {}),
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
      buildAuthorNode(),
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
      buildAuthorNode(),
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

export function buildArchiveSchema(options: {
  pageUrl: string;
  name: string;
  description: string;
  currentPage: number;
  items: readonly { title: string; url: string }[];
}): Record<string, unknown> {
  const breadcrumbs: BreadcrumbItem[] = [
    { name: 'Inicio', url: `${SITE.url}/` },
    { name: 'Archivo', url: `${SITE.url}/archivo/` },
  ];

  if (options.currentPage > 1) {
    breadcrumbs.push({
      name: `Página ${options.currentPage}`,
      url: options.pageUrl,
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildOrganizationNode(),
      buildAuthorNode(),
      buildWebsiteNode(),
      buildBreadcrumbNode(options.pageUrl, breadcrumbs),
      {
        '@type': 'CollectionPage',
        '@id': `${options.pageUrl}#webpage`,
        url: options.pageUrl,
        name: options.name,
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
  imageUrl: string;
  imageWidth: number;
  imageHeight: number;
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
          url: options.imageUrl,
          width: options.imageWidth,
          height: options.imageHeight,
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
