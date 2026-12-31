import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  buildSitemapLastmodMap,
  createSitemapSerializer,
  loadSitemapLastmodMap,
  type SitemapArticleMeta,
} from '../src/lib/sitemap-lastmod';

describe('sitemap-lastmod', () => {
  it('calcula lastmod real para artículos, categorías, portada y archivo paginado excluyendo borradores', () => {
    const articles: SitemapArticleMeta[] = [
      {
        slug: 'articulo-reciente',
        category: 'modelos',
        pubDate: new Date('2026-12-25T16:00:00Z'),
        draft: false,
      },
      {
        slug: 'articulo-actualizado',
        category: 'noticias',
        pubDate: new Date('2026-12-20T12:00:00Z'),
        updatedDate: new Date('2026-12-26T10:30:00Z'),
        draft: false,
      },
      {
        slug: 'articulo-antiguo',
        category: 'modelos',
        pubDate: new Date('2026-12-18T08:00:00Z'),
        draft: false,
      },
      {
        slug: 'borrador-futuro',
        category: 'modelos',
        pubDate: new Date('2026-12-30T12:00:00Z'),
        draft: true,
      },
    ];

    const map = buildSitemapLastmodMap(articles, { archivePageSize: 2 });

    expect(map.get('/articulos/articulo-reciente/')).toBe('2026-12-25T16:00:00.000Z');
    expect(map.get('/articulos/articulo-actualizado/')).toBe('2026-12-26T10:30:00.000Z');
    expect(map.get('/articulos/articulo-antiguo/')).toBe('2026-12-18T08:00:00.000Z');
    expect(map.has('/articulos/borrador-futuro/')).toBe(false);

    // Portada usa el máximo real entre publicados (updatedDate del 26 dic)
    expect(map.get('/')).toBe('2026-12-26T10:30:00.000Z');

    // Categorías usan el máximo de sus artículos publicados
    expect(map.get('/categorias/modelos/')).toBe('2026-12-25T16:00:00.000Z');
    expect(map.get('/categorias/noticias/')).toBe('2026-12-26T10:30:00.000Z');

    // Archivo ordenado por pubDate desc: página 1 tiene reciente + actualizado; página 2 tiene antiguo
    expect(map.get('/archivo/')).toBe('2026-12-26T10:30:00.000Z');
    expect(map.get('/archivo/2/')).toBe('2026-12-18T08:00:00.000Z');

    // Páginas estáticas sin fecha fiable no inventan lastmod
    expect(map.has('/acerca/')).toBe(false);
    expect(map.has('/privacidad/')).toBe(false);
  });

  it('serialize añade lastmod solo a URLs presentes en el mapa', () => {
    const map = new Map([
      ['/', '2026-12-25T16:00:00.000Z'],
      ['/articulos/demo/', '2026-12-24T12:00:00.000Z'],
    ]);
    const serialize = createSitemapSerializer({ lastmodByPathname: map });

    expect(serialize({ url: 'https://tendenciasia.dev/' })).toEqual({
      url: 'https://tendenciasia.dev/',
      lastmod: '2026-12-25T16:00:00.000Z',
    });

    expect(serialize({ url: 'https://tendenciasia.dev/articulos/demo/' })).toEqual({
      url: 'https://tendenciasia.dev/articulos/demo/',
      lastmod: '2026-12-24T12:00:00.000Z',
    });

    expect(serialize({ url: 'https://tendenciasia.dev/acerca/' })).toEqual({
      url: 'https://tendenciasia.dev/acerca/',
    });
  });

  it('carga las fechas reales de src/content/articulos', () => {
    const map = loadSitemapLastmodMap(
      path.resolve(process.cwd(), 'src/content/articulos'),
    );

    expect(map.get('/')).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    expect(map.get('/archivo/')).toBeDefined();
    expect(map.get('/categorias/modelos/')).toBeDefined();
  });
});
