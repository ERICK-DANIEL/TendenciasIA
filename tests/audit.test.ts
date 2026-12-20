import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  LIMITS,
  checkArticleHtml,
  checkDistFileCount,
  checkDraftIsolation,
  checkHtmlAccessibility,
  checkSourceImageSize,
  checkWebpOutputSize,
  computeLocalJsGzipBytes,
} from '../scripts/audit-dist.mjs';

const tempDirs: string[] = [];

function makeTempDir() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tendenciasia-audit-test-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('Validadores puros de scripts/audit-dist.mjs', () => {
  it('clasifica correctamente pesos de imágenes fuente (500 KB warn / 1.5 MB error)', () => {
    expect(checkSourceImageSize('hero.jpg', 400 * 1024)).toBeNull();
    expect(checkSourceImageSize('hero.jpg', 600 * 1024)?.level).toBe('warn');
    expect(checkSourceImageSize('hero.jpg', LIMITS.sourceImageMaxBytes + 1)?.level).toBe(
      'error',
    );
  });

  it('clasifica correctamente pesos de WebP emitidos (250 KB warn / 500 KB error)', () => {
    expect(checkWebpOutputSize('out.webp', 120 * 1024)).toBeNull();
    expect(checkWebpOutputSize('out.webp', 300 * 1024)?.level).toBe('warn');
    expect(checkWebpOutputSize('out.webp', LIMITS.webpMaxBytes + 1)?.level).toBe('error');
  });

  it('verifica cuotas de archivos en dist/ (10,000 warn / 18,000 error)', () => {
    expect(checkDistFileCount(25)).toBeNull();
    expect(checkDistFileCount(10_000)?.level).toBe('warn');
    expect(checkDistFileCount(18_000)?.level).toBe('error');
  });

  it('valida HTML de artículo completo y detecta inyecciones peligrosas en [data-article-body]', () => {
    const validHtml = `<!doctype html>
      <html lang="es">
        <head>
          <link rel="canonical" href="https://tendenciasia.dev/articulos/demo/" />
          <meta property="og:title" content="Demo" />
          <meta property="og:description" content="Descripción válida" />
          <meta property="og:image" content="https://tendenciasia.dev/og/demo.png" />
          <meta name="twitter:card" content="summary_large_image" />
        </head>
        <body>
          <div data-article-body class="prose"><p>Texto seguro.</p></div>
          <section data-sources-list><a href="https://example.com">Fuente</a></section>
        </body>
      </html>`;

    expect(
      checkArticleHtml({
        html: validHtml,
        slug: 'demo',
        filePath: 'dist/articulos/demo/index.html',
      }),
    ).toEqual([]);

    const unsafeHtml = validHtml.replace(
      '<p>Texto seguro.</p>',
      '<p><a href="javascript:alert(1)">mal</a></p><script>alert(1)</script><iframe src="https://x.test"></iframe>',
    );
    const errors = checkArticleHtml({
      html: unsafeHtml,
      slug: 'demo',
      filePath: 'dist/articulos/demo/index.html',
    });
    expect(errors.map((e) => e.rule)).toEqual(
      expect.arrayContaining([
        'article-body-no-script',
        'article-body-no-iframe',
        'article-body-no-javascript-href',
      ]),
    );
  });

  it('detecta input type="search" con aria-expanded sin role="combobox"', () => {
    const invalidHtml =
      '<input id="buscador-header" type="search" aria-expanded="false" aria-controls="resultados-busqueda" />';
    const errors = checkHtmlAccessibility(invalidHtml, 'dist/index.html');
    expect(errors.map((e) => e.rule)).toContain('a11y-search-combobox-role');

    const validHtml =
      '<input id="buscador-header" type="search" role="combobox" aria-autocomplete="list" aria-haspopup="listbox" aria-expanded="false" aria-controls="resultados-busqueda" />';
    expect(checkHtmlAccessibility(validHtml, 'dist/index.html')).toEqual([]);
  });

  it('calcula presupuesto JS gzip excluyendo JSON-LD y analítica externa', () => {
    const distDir = makeTempDir();
    fs.mkdirSync(path.join(distDir, 'scripts'), { recursive: true });
    fs.writeFileSync(
      path.join(distDir, 'scripts', 'share.js'),
      'console.log("hola tendenciasia");',
      'utf8',
    );

    const html = `
      <script type="application/ld+json">${'{"a":"' + 'x'.repeat(100000) + '"}'}</script>
      <script defer src="https://cloud.umami.is/script.js"></script>
      <script defer src="/scripts/share.js"></script>
    `;

    const result = computeLocalJsGzipBytes(html, distDir);
    expect(result.missingLocalScripts).toEqual([]);
    expect(result.totalGzipBytes).toBeGreaterThan(0);
    expect(result.totalGzipBytes).toBeLessThan(LIMITS.jsGzipMaxBytes);
  });

  it('detecta fugas de borradores en articulos, og, sitemap, rss, portada y categorías', () => {
    const distDir = makeTempDir();
    fs.mkdirSync(path.join(distDir, 'articulos', 'borrador-secreto'), { recursive: true });
    fs.writeFileSync(
      path.join(distDir, 'articulos', 'borrador-secreto', 'index.html'),
      '<html></html>',
    );
    fs.mkdirSync(path.join(distDir, 'og'), { recursive: true });
    fs.writeFileSync(path.join(distDir, 'og', 'borrador-secreto.png'), 'png');
    fs.writeFileSync(
      path.join(distDir, 'sitemap-0.xml'),
      '<loc>https://tendenciasia.dev/articulos/borrador-secreto/</loc>',
    );

    const errors = checkDraftIsolation({
      draftSlugs: ['borrador-secreto'],
      distDir,
    });
    expect(errors.map((e) => e.rule)).toEqual(
      expect.arrayContaining([
        'draft-isolation-article',
        'draft-isolation-og',
        'draft-isolation-reference',
      ]),
    );
  });
});
