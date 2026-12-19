import path from 'node:path';
import type { APIRoute, GetStaticPaths } from 'astro';
import type { CollectionEntry } from 'astro:content';
import { CATEGORIES } from '@data/site';
import { formatSpanishDate, getPublishedArticles } from '@lib/articles';
import { renderArticleOgPng, resolveHeroImageDiskPath } from '@lib/og';

export const getStaticPaths: GetStaticPaths = async () => {
  const articles = await getPublishedArticles({ includeDrafts: false });

  return articles.map((article) => ({
    params: { slug: article.id },
    props: { article },
  }));
};

export const GET: APIRoute = async ({ props }) => {
  const { article } = props as { article: CollectionEntry<'articulos'> };

  if (!article.filePath) {
    throw new Error(
      `No se encontró filePath para el artículo "${article.id}" al generar tarjeta OG.`,
    );
  }

  const entryDiskPath = path.resolve(process.cwd(), article.filePath);
  const heroImageDiskPath = resolveHeroImageDiskPath(entryDiskPath);
  const categoryLabel = CATEGORIES[article.data.category].label;
  const dateLabel = formatSpanishDate(article.data.pubDate);

  const pngBuffer = await renderArticleOgPng({
    title: article.data.title,
    categoryLabel,
    dateLabel,
    heroImageDiskPath,
  });

  return new Response(new Uint8Array(pngBuffer), {
    headers: {
      'Content-Type': 'image/png',
    },
  });
};
