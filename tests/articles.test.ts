import { describe, expect, it } from 'vitest';
import { z } from 'astro/zod';
import {
  createBaseContentSchema,
  extractSlugFromEntryPath,
} from '@lib/content-schema';
import {
  buildHomeLayoutData,
  computeActiveCategories,
  computeVisibleCategories,
  filterAndSortPublished,
  formatApaCitation,
  formatIeeeCitation,
  formatIsoDate,
  formatSpanishDate,
  getRelatedArticles,
  type ArticleLike,
} from '@lib/articles';
import {
  AUTHOR_ID,
  ORG_ID,
  buildArchiveSchema,
  buildArticleSchema,
  buildAuthorNode,
  buildOrganizationNode,
  buildWebsiteNode,
} from '@lib/schema';

const schema = createBaseContentSchema(z.string().min(1));

function makeValidPayload(overrides: Record<string, unknown> = {}) {
  return {
    title: 'Lanzamiento de un nuevo modelo abierto de razonamiento',
    description:
      'Resumen técnico con contexto, benchmarks verificables y aplicaciones prácticas del nuevo modelo.',
    pubDate: '2026-12-17T00:00:00Z',
    category: 'modelos',
    tags: ['modelos-abiertos', 'razonamiento'],
    heroImage: './hero.webp',
    heroImageAlt: 'Portada editorial mostrando arquitectura del nuevo modelo',
    authorTakeaway:
      'El avance en inferencia local reduce costos para equipos pequeños sin sacrificar precisión.',
    sources: [
      {
        label: 'Anuncio oficial del lanzamiento',
        url: 'https://example.com/anuncio',
      },
    ],
    draft: false,
    ...overrides,
  };
}

describe('createBaseContentSchema', () => {
  it('acepta un artículo válido y asigna draft=true por defecto si se omite', () => {
    const payload = makeValidPayload();
    delete (payload as Record<string, unknown>).draft;

    const parsed = schema.parse(payload);
    expect(parsed.draft).toBe(true);
    expect(parsed.pubDate).toBeInstanceOf(Date);
  });

  it('valida límites exactos de longitud para title (10..95)', () => {
    expect(schema.safeParse(makeValidPayload({ title: 'a'.repeat(9) })).success).toBe(false);
    expect(schema.safeParse(makeValidPayload({ title: 'a'.repeat(10) })).success).toBe(true);
    expect(schema.safeParse(makeValidPayload({ title: 'a'.repeat(95) })).success).toBe(true);
    expect(schema.safeParse(makeValidPayload({ title: 'a'.repeat(96) })).success).toBe(false);
  });

  it('valida límites exactos de longitud para description (40..160)', () => {
    expect(
      schema.safeParse(makeValidPayload({ description: 'b'.repeat(39) })).success,
    ).toBe(false);
    expect(
      schema.safeParse(makeValidPayload({ description: 'b'.repeat(40) })).success,
    ).toBe(true);
    expect(
      schema.safeParse(makeValidPayload({ description: 'b'.repeat(160) })).success,
    ).toBe(true);
    expect(
      schema.safeParse(makeValidPayload({ description: 'b'.repeat(161) })).success,
    ).toBe(false);
  });

  it('valida cantidad y formato de tags (1..5 kebab-case)', () => {
    expect(schema.safeParse(makeValidPayload({ tags: [] })).success).toBe(false);
    expect(schema.safeParse(makeValidPayload({ tags: ['ia'] })).success).toBe(true);
    expect(
      schema.safeParse(makeValidPayload({ tags: ['a', 'b', 'c', 'd', 'e'] })).success,
    ).toBe(true);
    expect(
      schema.safeParse(makeValidPayload({ tags: ['a', 'b', 'c', 'd', 'e', 'f'] }))
        .success,
    ).toBe(false);
    expect(schema.safeParse(makeValidPayload({ tags: ['ConMayusculas'] })).success).toBe(
      false,
    );
  });

  it('rechaza categorías fuera del catálogo cerrado v1', () => {
    expect(schema.safeParse(makeValidPayload({ category: 'tutoriales' })).success).toBe(
      false,
    );
  });

  it('rechaza sources vacío o con protocolos distintos de http/https', () => {
    expect(schema.safeParse(makeValidPayload({ sources: [] })).success).toBe(false);
    expect(
      schema.safeParse(
        makeValidPayload({
          sources: [{ label: 'XSS', url: 'javascript:alert(1)' }],
        }),
      ).success,
    ).toBe(false);
    expect(
      schema.safeParse(
        makeValidPayload({
          sources: [{ label: 'Data URI', url: 'data:text/html,<script>1</script>' }],
        }),
      ).success,
    ).toBe(false);
    expect(
      schema.safeParse(
        makeValidPayload({
          sources: [{ label: 'HTTP válido', url: 'http://example.org/doc' }],
        }),
      ).success,
    ).toBe(true);
  });
});

describe('extractSlugFromEntryPath', () => {
  it('extrae el slug de una carpeta válida YYYY-MM-DD-<slug-ascii>/index.md', () => {
    expect(extractSlugFromEntryPath('2026-12-17-bienvenida-tendenciasia/index.md')).toBe(
      'bienvenida-tendenciasia',
    );
    expect(extractSlugFromEntryPath('2026-12-17-modelo-v2\\index.md')).toBe('modelo-v2');
  });

  it('rechaza carpetas con acentos, ñ, mayúsculas o sin fecha', () => {
    expect(() =>
      extractSlugFromEntryPath('2026-12-17-análisis-rápido/index.md'),
    ).toThrow();
    expect(() =>
      extractSlugFromEntryPath('2026-12-17-diseño-español/index.md'),
    ).toThrow();
    expect(() => extractSlugFromEntryPath('sin-fecha-slug/index.md')).toThrow();
    expect(() =>
      extractSlugFromEntryPath('2026-12-17-nested/extra/index.md'),
    ).toThrow();
  });
});

describe('formatSpanishDate', () => {
  it('formatea en es-MX usando America/Mexico_City sin saltar al día siguiente por la noche', () => {
    expect(formatSpanishDate(new Date('2026-12-19T18:40:23-06:00'))).toBe(
      '19 de diciembre de 2026',
    );
    expect(formatSpanishDate('2026-01-01T00:00:00-06:00')).toBe('1 de enero de 2026');
    expect(formatIsoDate('2026-12-19T23:30:00-06:00')).toBe('2026-12-19');
  });

  it('genera citas APA e IEEE consistentes en America/Mexico_City', () => {
    const input = {
      slug: 'rusty-teams-cliente-nativo-rust',
      title: 'Rusty Teams: cliente nativo de Microsoft Teams en Rust',
      pubDate: new Date('2026-12-19T18:40:23-06:00'),
      url: 'https://tendenciasia.dev/articulos/rusty-teams-cliente-nativo-rust/',
    };

    const apa = formatApaCitation(input);
    expect(apa).toBe(
      'Erick Daniel Martínez Martínez (2026, 19 de diciembre). Rusty Teams: cliente nativo de Microsoft Teams en Rust. TendenciasIA. https://tendenciasia.dev/articulos/rusty-teams-cliente-nativo-rust/',
    );

    const ieee = formatIeeeCitation(input);
    expect(ieee).toBe(
      'Erick Daniel Martínez Martínez, "Rusty Teams: cliente nativo de Microsoft Teams en Rust," TendenciasIA, 19 dic. 2026. [En línea]. Disponible en: https://tendenciasia.dev/articulos/rusty-teams-cliente-nativo-rust/',
    );
  });

  it('declara autoría humana (Person) y perfiles públicos (sameAs) en JSON-LD', () => {
    const author = buildAuthorNode();
    expect(author['@type']).toBe('Person');
    expect(author['@id']).toBe(AUTHOR_ID);
    expect(author.name).toBe('Erick Daniel Martínez Martínez');
    expect(author.jobTitle).toBe('Ingeniero de software');
    expect(author.sameAs).toEqual(
      expect.arrayContaining([
        'https://github.com/ERICK-DANIEL',
        'https://www.linkedin.com/in/erick-daniel-mart%C3%ADnez-mart%C3%ADnez-645026306/',
        'https://x.com/tendenciasiadev',
      ]),
    );

    const org = buildOrganizationNode();
    expect(org['@id']).toBe(ORG_ID);
    expect(org.founder).toEqual({ '@id': AUTHOR_ID });
    expect(org.logo).toEqual(
      expect.objectContaining({
        url: 'https://tendenciasia.dev/apple-touch-icon.png',
        width: 180,
        height: 180,
      }),
    );
    expect(org.sameAs).toEqual(
      expect.arrayContaining([
        'https://x.com/tendenciasiadev',
        'https://github.com/ERICK-DANIEL/TendenciasIA',
      ]),
    );

    const website = buildWebsiteNode();
    expect(website).not.toHaveProperty('potentialAction');
  });

  it('usa la imagen editorial limpia y sus dimensiones en BlogPosting JSON-LD', () => {
    const schemaGraph = buildArticleSchema({
      canonicalUrl: 'https://tendenciasia.dev/articulos/demo/',
      title: 'Artículo de prueba',
      description: 'Descripción editorial verificada.',
      pubDate: new Date('2026-12-22T12:00:00-06:00'),
      categoryLabel: 'Herramientas',
      categoryUrl: 'https://tendenciasia.dev/categorias/herramientas/',
      tags: ['ia', 'herramientas'],
      imageUrl: 'https://tendenciasia.dev/_astro/hero.abc123.webp',
      imageWidth: 1200,
      imageHeight: 675,
      citations: ['https://example.com/fuente'],
    });

    const graph = schemaGraph['@graph'] as Record<string, unknown>[];
    const posting = graph.find((node) => node['@type'] === 'BlogPosting');
    expect(posting?.image).toEqual({
      '@type': 'ImageObject',
      url: 'https://tendenciasia.dev/_astro/hero.abc123.webp',
      width: 1200,
      height: 675,
    });
    expect(posting?.citation).toEqual(['https://example.com/fuente']);
  });
});

describe('filterAndSortPublished, computeActiveCategories y getRelatedArticles', () => {
  const sampleEntries: ArticleLike[] = [
    {
      id: 'actual',
      data: {
        title: 'Artículo actual de prueba',
        description: 'Descripción de prueba suficientemente larga para este artículo.',
        pubDate: new Date('2026-12-17T00:00:00Z'),
        category: 'modelos',
        tags: ['llm', 'open-source'],
        draft: false,
      },
    },
    {
      id: 'misma-cat-y-tag',
      data: {
        title: 'Misma categoría y una etiqueta compartida',
        description: 'Descripción de prueba suficientemente larga para este artículo.',
        pubDate: new Date('2026-12-10T00:00:00Z'),
        category: 'modelos',
        tags: ['llm'],
        draft: false,
      },
    },
    {
      id: 'dos-tags-otra-cat',
      data: {
        title: 'Otra categoría pero dos etiquetas compartidas',
        description: 'Descripción de prueba suficientemente larga para este artículo.',
        pubDate: new Date('2026-12-15T00:00:00Z'),
        category: 'analisis',
        tags: ['llm', 'open-source'],
        draft: false,
      },
    },
    {
      id: 'misma-cat-sin-tags',
      data: {
        title: 'Misma categoría sin etiquetas compartidas',
        description: 'Descripción de prueba suficientemente larga para este artículo.',
        pubDate: new Date('2026-12-16T00:00:00Z'),
        category: 'modelos',
        tags: ['benchmarks'],
        draft: false,
      },
    },
    {
      id: 'sin-coincidencia-reciente',
      data: {
        title: 'Sin coincidencia pero reciente',
        description: 'Descripción de prueba suficientemente larga para este artículo.',
        pubDate: new Date('2026-12-18T00:00:00Z'),
        category: 'herramientas',
        tags: ['cli'],
        draft: false,
      },
    },
    {
      id: 'borrador-oculto',
      data: {
        title: 'Borrador que no debe publicarse',
        description: 'Descripción de prueba suficientemente larga para este artículo.',
        pubDate: new Date('2026-12-19T00:00:00Z'),
        category: 'noticias',
        tags: ['llm'],
        draft: true,
      },
    },
  ];

  it('filtra borradores por defecto y ordena por fecha descendente', () => {
    const published = filterAndSortPublished(sampleEntries, false);
    expect(published.map((e) => e.id)).toEqual([
      'sin-coincidencia-reciente',
      'actual',
      'misma-cat-sin-tags',
      'dos-tags-otra-cat',
      'misma-cat-y-tag',
    ]);

    const withDrafts = filterAndSortPublished(sampleEntries, true);
    expect(withDrafts[0]?.id).toBe('borrador-oculto');
  });

  it('ordena artículos del mismo día del más reciente al más antiguo según la hora exacta', () => {
    const sameDay: ArticleLike[] = [
      {
        id: 'a-primero-en-el-dia',
        data: {
          title: 'Primero publicado en la tarde',
          description: 'Descripción de prueba suficientemente larga para este artículo.',
          pubDate: new Date('2026-12-19T15:45:09-06:00'),
          category: 'herramientas',
          tags: ['rust'],
          draft: false,
        },
      },
      {
        id: 'z-segundo-en-el-dia',
        data: {
          title: 'Segundo publicado en la tarde',
          description: 'Descripción de prueba suficientemente larga para este artículo.',
          pubDate: new Date('2026-12-19T18:36:35-06:00'),
          category: 'herramientas',
          tags: ['temas'],
          draft: false,
        },
      },
      {
        id: 'm-tercero-mas-reciente',
        data: {
          title: 'Más reciente del día',
          description: 'Descripción de prueba suficientemente larga para este artículo.',
          pubDate: new Date('2026-12-19T18:40:23-06:00'),
          category: 'herramientas',
          tags: ['rust'],
          draft: false,
        },
      },
    ];

    expect(filterAndSortPublished(sameDay, false).map((e) => e.id)).toEqual([
      'm-tercero-mas-reciente',
      'z-segundo-en-el-dia',
      'a-primero-en-el-dia',
    ]);
  });

  it('calcula solo categorías activas con conteo mayor a cero', () => {
    const published = filterAndSortPublished(sampleEntries, false);
    const active = computeActiveCategories(published);
    expect(active.map((c) => [c.key, c.count])).toEqual([
      ['modelos', 3],
      ['herramientas', 1],
      ['analisis', 1],
    ]);
  });

  it('incluye categorías fijas como noticias aunque aún tengan cero artículos publicados', () => {
    const published = filterAndSortPublished(sampleEntries, false);
    const visible = computeVisibleCategories(published);
    expect(visible.map((c) => [c.key, c.count])).toEqual([
      ['noticias', 0],
      ['modelos', 3],
      ['herramientas', 1],
      ['analisis', 1],
    ]);
  });

  it('ordena relacionados usando +3 por categoría y +2 por etiqueta compartida', () => {
    const published = filterAndSortPublished(sampleEntries, false);
    const current = sampleEntries[0];
    // Scores:
    // misma-cat-y-tag: +3 +2 = 5
    // dos-tags-otra-cat: +2 +2 = 4
    // misma-cat-sin-tags: +3 = 3
    // sin-coincidencia-reciente: 0
    const related = getRelatedArticles(published, current, 3);
    expect(related.map((e) => e.id)).toEqual([
      'misma-cat-y-tag',
      'dos-tags-otra-cat',
      'misma-cat-sin-tags',
    ]);
  });

  it('hace fallback a los más recientes cuando no hay coincidencias', () => {
    const isolated: ArticleLike = {
      id: 'aislado',
      data: {
        title: 'Artículo aislado sin coincidencias',
        description: 'Descripción de prueba suficientemente larga para este artículo.',
        pubDate: new Date('2026-12-01T00:00:00Z'),
        category: 'noticias',
        tags: ['evento-unico'],
        draft: false,
      },
    };
    const pool = [...filterAndSortPublished(sampleEntries, false), isolated];
    const related = getRelatedArticles(pool, isolated, 2);
    expect(related.map((e) => e.id)).toEqual(['sin-coincidencia-reciente', 'actual']);
  });

  it('devuelve arreglo vacío cuando el catálogo tiene 1 único artículo', () => {
    const onlyOne = [sampleEntries[0]];
    expect(getRelatedArticles(onlyOne, sampleEntries[0], 3)).toEqual([]);
  });
});

describe('buildHomeLayoutData y buildArchiveSchema', () => {
  const manyEntries: ArticleLike[] = [
    {
      id: 'n-1',
      data: {
        title: 'Noticia principal reciente',
        description: 'Descripción de prueba suficientemente larga para este artículo.',
        pubDate: new Date('2026-12-23T12:00:00Z'),
        category: 'noticias',
        tags: ['ia'],
        draft: false,
      },
    },
    {
      id: 'n-2',
      data: {
        title: 'Segunda noticia en riel',
        description: 'Descripción de prueba suficientemente larga para este artículo.',
        pubDate: new Date('2026-12-22T12:00:00Z'),
        category: 'noticias',
        tags: ['ia'],
        draft: false,
      },
    },
    {
      id: 'h-1',
      data: {
        title: 'Herramienta reciente en riel',
        description: 'Descripción de prueba suficientemente larga para este artículo.',
        pubDate: new Date('2026-12-21T12:00:00Z'),
        category: 'herramientas',
        tags: ['cli'],
        draft: false,
      },
    },
    {
      id: 'm-1',
      data: {
        title: 'Modelo reciente en riel',
        description: 'Descripción de prueba suficientemente larga para este artículo.',
        pubDate: new Date('2026-12-20T12:00:00Z'),
        category: 'modelos',
        tags: ['llm'],
        draft: false,
      },
    },
    {
      id: 'm-2',
      data: {
        title: 'Segundo modelo en riel',
        description: 'Descripción de prueba suficientemente larga para este artículo.',
        pubDate: new Date('2026-12-19T12:00:00Z'),
        category: 'modelos',
        tags: ['llm'],
        draft: false,
      },
    },
    {
      id: 'n-3',
      data: {
        title: 'Noticia para sección',
        description: 'Descripción de prueba suficientemente larga para este artículo.',
        pubDate: new Date('2026-12-18T12:00:00Z'),
        category: 'noticias',
        tags: ['ia'],
        draft: false,
      },
    },
    {
      id: 'h-2',
      data: {
        title: 'Herramienta 2 para sección',
        description: 'Descripción de prueba suficientemente larga para este artículo.',
        pubDate: new Date('2026-12-17T12:00:00Z'),
        category: 'herramientas',
        tags: ['cli'],
        draft: false,
      },
    },
    {
      id: 'h-3',
      data: {
        title: 'Herramienta 3 para sección',
        description: 'Descripción de prueba suficientemente larga para este artículo.',
        pubDate: new Date('2026-12-16T12:00:00Z'),
        category: 'herramientas',
        tags: ['cli'],
        draft: false,
      },
    },
    {
      id: 'h-4',
      data: {
        title: 'Herramienta 4 para sección',
        description: 'Descripción de prueba suficientemente larga para este artículo.',
        pubDate: new Date('2026-12-15T12:00:00Z'),
        category: 'herramientas',
        tags: ['cli'],
        draft: false,
      },
    },
    {
      id: 'h-5',
      data: {
        title: 'Herramienta 5 solo en archivo',
        description: 'Descripción de prueba suficientemente larga para este artículo.',
        pubDate: new Date('2026-12-14T12:00:00Z'),
        category: 'herramientas',
        tags: ['cli'],
        draft: false,
      },
    },
    {
      id: 'a-1',
      data: {
        title: 'Análisis técnico único',
        description: 'Descripción de prueba suficientemente larga para este artículo.',
        pubDate: new Date('2026-12-13T12:00:00Z'),
        category: 'analisis',
        tags: ['arquitectura'],
        draft: false,
      },
    },
  ];

  it('separa portada, riel de 4 y bloques por categoría sin duplicar el destacado', () => {
    const sorted = filterAndSortPublished(manyEntries, false);
    const categories = computeVisibleCategories(sorted);
    const home = buildHomeLayoutData(sorted, categories, {
      railCount: 4,
      perCategoryLimit: 3,
    });

    expect(home.featured?.id).toBe('n-1');
    expect(home.recentRail.map((a) => a.id)).toEqual(['n-2', 'h-1', 'm-1', 'm-2']);

    const byKey = new Map(
      home.categorySections.map((s) => [s.category.key, s.articles.map((a) => a.id)]),
    );
    expect(byKey.get('noticias')).toEqual(['n-3']);
    // Todos los artículos de modelos estaban en el riel: hace fallback excluyendo featured
    expect(byKey.get('modelos')).toEqual(['m-1', 'm-2']);
    // Herramientas se acota a 3 y deja h-5 para /archivo/ y /categorias/herramientas/
    expect(byKey.get('herramientas')).toEqual(['h-2', 'h-3', 'h-4']);
    expect(byKey.get('analisis')).toEqual(['a-1']);
    expect(home.hasArchiveOverflow).toBe(true);
    expect(home.visibleArticles.map((a) => a.id)).not.toContain('h-5');
  });

  it('genera BreadcrumbList y CollectionPage JSON-LD válidos para páginas del archivo', () => {
    const schemaGraph = buildArchiveSchema({
      pageUrl: 'https://tendenciasia.dev/archivo/2/',
      name: 'Archivo de artículos — Página 2',
      description: 'Índice cronológico completo.',
      currentPage: 2,
      items: [
        {
          title: 'Artículo antiguo',
          url: 'https://tendenciasia.dev/articulos/antiguo/',
        },
      ],
    });

    const graph = schemaGraph['@graph'] as Record<string, unknown>[];
    const breadcrumb = graph.find((n) => n['@type'] === 'BreadcrumbList');
    const pageNode = graph.find((n) => n['@type'] === 'CollectionPage');

    expect(breadcrumb?.itemListElement).toHaveLength(3);
    expect(pageNode?.url).toBe('https://tendenciasia.dev/archivo/2/');
  });
});
