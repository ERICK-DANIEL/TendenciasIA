import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { CATEGORIES, SITE } from '@data/site';
import { getPublishedArticles } from '@lib/articles';

export const GET: APIRoute = async (context) => {
  const articles = await getPublishedArticles({ includeDrafts: false });

  return rss({
    title: SITE.title,
    description: SITE.description,
    site: context.site ?? SITE.url,
    customData: '<language>es-mx</language>',
    items: articles.map((article) => ({
      title: article.data.title,
      pubDate: article.data.pubDate,
      description: article.data.description,
      link: `/articulos/${article.id}/`,
      categories: [CATEGORIES[article.data.category].label],
    })),
  });
};
