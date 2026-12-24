import type { APIRoute } from 'astro';
import { SITE } from '@data/site';
import {
  formatIsoDate,
  getPublishedArticles,
  getVisibleCategories,
} from '@lib/articles';

export const GET: APIRoute = async () => {
  const [articles, categories] = await Promise.all([
    getPublishedArticles({ includeDrafts: false }),
    getVisibleCategories({ includeDrafts: false }),
  ]);

  const lines: string[] = [
    `# ${SITE.title}`,
    '',
    `> ${SITE.description}`,
    '',
    '## Información general',
    '',
    `- Sitio: ${SITE.url}/`,
    `- Idioma: ${SITE.locale}`,
    `- Autor y editor: ${SITE.authorProfile.name} (${SITE.authorProfile.jobTitle})`,
    `- Perfil del autor y criterio editorial: ${SITE.url}/acerca/#autor`,
    `- X (Twitter): ${SITE.social.x}`,
    `- GitHub: ${SITE.authorProfile.github}`,
    `- LinkedIn: ${SITE.authorProfile.linkedin}`,
    `- Contacto editorial: ${SITE.authorProfile.email}`,
    `- Política de privacidad: ${SITE.url}/privacidad/`,
    `- Archivo completo: ${SITE.url}/archivo/`,
    `- Feed RSS: ${SITE.url}/rss.xml`,
    `- Mapa del sitio: ${SITE.url}/sitemap-index.xml`,
    '',
  ];

  if (categories.length > 0) {
    lines.push('## Secciones', '');
    for (const cat of categories) {
      lines.push(
        `- [${cat.heading}](${SITE.url}/categorias/${cat.key}/): ${cat.description}`,
      );
    }
    lines.push('');
  }

  if (articles.length > 0) {
    lines.push('## Artículos publicados', '');
    for (const article of articles) {
      const dateIso = formatIsoDate(article.data.pubDate);
      lines.push(
        `- [${article.data.title}](${SITE.url}/articulos/${article.id}/) (${dateIso}): ${article.data.description}`,
      );
    }
    lines.push('');
  }

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
