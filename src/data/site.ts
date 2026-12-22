import type { CategoryKey } from '@lib/content-schema';

function normalizeOptionalUrl(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed) {
    return undefined;
  }
  return trimmed;
}

function extractXHandle(xUrl: string | undefined): string | undefined {
  if (!xUrl) {
    return undefined;
  }
  try {
    const parsed = new URL(xUrl);
    const segment = parsed.pathname.split('/').filter(Boolean)[0];
    if (!segment || !/^[a-zA-Z0-9_]{1,15}$/.test(segment)) {
      return undefined;
    }
    return `@${segment}`;
  } catch {
    const clean = xUrl.replace(/^@/, '').trim();
    return /^[a-zA-Z0-9_]{1,15}$/.test(clean) ? `@${clean}` : undefined;
  }
}

export interface CategoryMeta {
  readonly label: string;
  readonly heading: string;
  readonly seoTitle: string;
  readonly description: string;
}

export const PINNED_CATEGORIES: readonly CategoryKey[] = [
  'noticias',
  'modelos',
  'herramientas',
];

export const CATEGORIES: Record<CategoryKey, CategoryMeta> = {
  noticias: {
    label: 'Noticias',
    heading: 'Noticias de IA',
    seoTitle: 'Noticias de IA: anuncios y novedades',
    description:
      'Novedades, lanzamientos y anuncios recientes sobre inteligencia artificial con contexto técnico y enlaces a fuentes primarias.',
  },
  modelos: {
    label: 'Modelos',
    heading: 'Modelos de IA',
    seoTitle: 'Modelos de IA: lanzamientos y benchmarks',
    description:
      'Lanzamientos, comparativas, precios por API y benchmarks verificables de los nuevos modelos de inteligencia artificial en español.',
  },
  herramientas: {
    label: 'Herramientas',
    heading: 'Herramientas de IA',
    seoTitle: 'Herramientas de IA: clientes, CLI y MCP',
    description:
      'Aplicaciones, utilidades, servidores MCP y flujos prácticos de inteligencia artificial analizados con pruebas y fuentes directas.',
  },
  analisis: {
    label: 'Análisis',
    heading: 'Análisis de IA',
    seoTitle: 'Análisis de IA: contexto técnico profundo',
    description:
      'Contexto técnico, arquitectura y lectura en profundidad sobre tendencias de inteligencia artificial con fuentes primarias abiertas.',
  },
};

const DEFAULT_X_URL = 'https://x.com/tendenciasiadev';
const resolvedXUrl =
  normalizeOptionalUrl(import.meta.env.PUBLIC_X_URL) ?? DEFAULT_X_URL;

export const SITE = {
  title: 'TendenciasIA',
  homeTitle: 'TendenciasIA: noticias, modelos y análisis de IA',
  description:
    'Publicación independiente en español sobre noticias, modelos, herramientas y análisis técnico de inteligencia artificial.',
  author: 'Erick Daniel Martínez Martínez',
  authorProfile: {
    name: 'Erick Daniel Martínez Martínez',
    jobTitle: 'Ingeniero de software',
    affiliation: 'Universidad Veracruzana',
    location: 'México',
    email: 'erickdanielmartinezmartinez123@gmail.com',
    bio: 'Ingeniero de software en México (Universidad Veracruzana) con experiencia en TypeScript, React, Next.js, Node.js, Python, Java y nube (AWS, Google Cloud y Cloudflare). Creador y editor de TendenciasIA.',
    github: 'https://github.com/ERICK-DANIEL',
    linkedin:
      'https://www.linkedin.com/in/erick-daniel-mart%C3%ADnez-mart%C3%ADnez-645026306/',
    knowsAbout: [
      'Inteligencia artificial',
      'Ingeniería de software',
      'Modelos de lenguaje (LLM)',
      'Herramientas para desarrolladores',
      'TypeScript',
      'Python',
    ],
  },
  url: 'https://tendenciasia.dev',
  locale: 'es-MX',
  ogLocale: 'es_MX',
  timeZone: 'America/Mexico_City',
  social: {
    x: resolvedXUrl,
    xHandle: extractXHandle(resolvedXUrl),
    tiktok: normalizeOptionalUrl(import.meta.env.PUBLIC_TIKTOK_URL),
    github: 'https://github.com/ERICK-DANIEL',
    repo: 'https://github.com/ERICK-DANIEL/TendenciasIA',
    linkedin:
      'https://www.linkedin.com/in/erick-daniel-mart%C3%ADnez-mart%C3%ADnez-645026306/',
    email: 'erickdanielmartinezmartinez123@gmail.com',
    fediverseCreator: normalizeOptionalUrl(
      import.meta.env.PUBLIC_FEDIVERSE_CREATOR,
    ),
  },
  analytics: {
    umamiWebsiteId: normalizeOptionalUrl(import.meta.env.PUBLIC_UMAMI_WEBSITE_ID),
    umamiScriptUrl:
      normalizeOptionalUrl(import.meta.env.PUBLIC_UMAMI_SCRIPT_URL) ??
      'https://cloud.umami.is/script.js',
  },
} as const;
