import type { CategoryKey } from '@lib/content-schema';

function normalizeOptionalUrl(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed) {
    return undefined;
  }
  return trimmed;
}

export interface CategoryMeta {
  readonly label: string;
  readonly description: string;
}

export const CATEGORIES: Record<CategoryKey, CategoryMeta> = {
  noticias: {
    label: 'Noticias',
    description: 'Novedades y anuncios recientes sobre inteligencia artificial.',
  },
  modelos: {
    label: 'Modelos',
    description: 'Lanzamientos, comparativas y capacidades de nuevos modelos de IA.',
  },
  herramientas: {
    label: 'Herramientas',
    description: 'Aplicaciones, utilidades y flujos prácticos alrededor de la IA.',
  },
  analisis: {
    label: 'Análisis',
    description: 'Contexto técnico y lectura en profundidad sobre tendencias de IA.',
  },
};

export const SITE = {
  title: 'TendenciasIA',
  description:
    'Publicación personal en español sobre noticias, modelos, herramientas y análisis técnico de inteligencia artificial.',
  author: 'Equipo TendenciasIA',
  url: 'https://tendenciasia.dev',
  locale: 'es-MX',
  ogLocale: 'es_MX',
  social: {
    x: normalizeOptionalUrl(import.meta.env.PUBLIC_X_URL),
    tiktok: normalizeOptionalUrl(import.meta.env.PUBLIC_TIKTOK_URL),
  },
  analytics: {
    umamiWebsiteId: normalizeOptionalUrl(import.meta.env.PUBLIC_UMAMI_WEBSITE_ID),
    umamiScriptUrl:
      normalizeOptionalUrl(import.meta.env.PUBLIC_UMAMI_SCRIPT_URL) ??
      'https://cloud.umami.is/script.js',
  },
} as const;
