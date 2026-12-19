import type { APIRoute } from 'astro';
import { CATEGORIES } from '@data/site';
import { formatSpanishDate, getPublishedArticles } from '@lib/articles';

export const GET: APIRoute = async () => {
  const articles = await getPublishedArticles();

  const items = articles.map((article) => ({
    slug: article.id,
    title: article.data.title,
    description: article.data.description,
    category: article.data.category,
    categoryLabel: CATEGORIES[article.data.category].label,
    tags: article.data.tags,
    dateLabel: formatSpanishDate(article.data.pubDate),
    url: `/articulos/${article.id}/`,
  }));

  return new Response(JSON.stringify(items), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
