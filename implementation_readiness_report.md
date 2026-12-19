# Goldfish Review Report — Stage 9 (Implementation Readiness Test)

**Target:** `docs/designs/tendenciasia.md` (`DetailedRange: 326-458`, con contexto `1-325`)
**Standards:** `egm-implementation-readiness -> implementation-readiness-standard.md`, `egm-codebase-details -> implementation-readiness-standard.md`, `egm-style -> Technical Copy Editor`
**GoldfishContext:** `concepts_brief.md`

## Reviewer Status

| Reviewer | Status |
| --- | --- |
| `egm-implementation-readiness` | `completed` |
| `egm-codebase-details` | `completed` |
| `egm-style` | `completed` |

## Prioritized Findings (Blockers -> Major -> Nits)

### `[readiness-1-1]` Ausencia de partición en fases incrementales y puntos de control verificables - Severity: Blocker
* **Reviewer Lens:** `egm-implementation-readiness`, `egm-codebase-details`
* **Affected Scope:** `Detailed Implementation Plan` (líneas 326–443, Ítems 1–28)
* **Discrepancy Description**: El plan lista 28 bloques (>50 archivos) en una única secuencia monolítica sin fases ni puntos de verificación intermedios compilables y testeables, incumpliendo `Phasing & Checkpoints` de `implementation-readiness-standard.md`.
* **Rationale & Recommendation**: Dividir la implementación en 4 fases incrementales donde cada cierre deje el repositorio estable y ejecute un comando de verificación concreto (por ejemplo: Fase 1 configuración/esquema + `npm run check`; Fase 2 librerías puras + `npm test`; Fase 3 estilos/layouts/páginas/endpoints + `npm run build`; Fase 4 verificación/skill/README + `npm run verify`).

### `[codebase-1-1]` Campo reservado `slug` en Astro 5 (`glob()` loader) y esquema sin desacoplar para Vitest - Severity: Blocker
* **Reviewer Lens:** `egm-codebase-details`, `egm-implementation-readiness`
* **Affected Scope:** Ítems 3, 4, 13, 27 (líneas 340–346, 380–383, 436–438; ref. 133–154)
* **Discrepancy Description**: (a) Declarar `slug` en `baseContentSchema` junto a `glob()` en Astro 5 dispara `ContentSchemaContainsSlugError` y no define `generateId` ni validación de unicidad frente a `YYYY-MM-DD-<slug-ascii>/`; (b) `tests/articles.test.ts` intenta probar `src/content.config.ts` (que importa `astro:content`) sin `vitest.config.ts` (`getViteConfig()`) ni resolución de alias `@*`, provocando fallo inmediato en `vitest run`.
* **Rationale & Recommendation**: Eliminar `slug` del frontmatter Zod y derivarlo vía `generateId` en `glob()` (validando ASCII kebab-case y unicidad); extraer el esquema puro a `src/lib/content-schema.ts` (usando `astro/zod` con validador de imagen inyectable); y añadir `vitest.config.ts` usando `getViteConfig()` de `astro/config`.

### `[codebase-1-2]` Dependencias obligatorias faltantes en `package.json` (`@astrojs/check`, parser YAML, versiones) - Severity: Blocker
* **Reviewer Lens:** `egm-codebase-details`, `egm-implementation-readiness`, `egm-style`
* **Affected Scope:** Ítems 3, 18, 26, 28 (líneas 340–343, 400–402, 432–434, 440–442)
* **Discrepancy Description**: `package.json` omite `@astrojs/check` (obligatorio para que `astro check` corra sin prompts en CI), no separa `dependencies` vs. `devDependencies` ni fija rangos mayores (`astro@^5`, etc.), y omite un parser YAML (`yaml`/`gray-matter`) necesario si scripts en Node puro leen frontmatter de disco (además de aclarar cómo se invoca `wrangler rollback`: `npx wrangler` o `devDependency`).
* **Rationale & Recommendation**: Separar `dependencies` y `devDependencies`, añadir `@astrojs/check` y fijar versiones mayores/exactas en `package.json` (añadiendo parser YAML solo si algún script Node parsea frontmatter).

### `[codebase-1-3]` Opción inválida `allowDangerousHtml: false` en `astro.config` y brecha de seguridad en `.mdx` - Severity: Blocker
* **Reviewer Lens:** `egm-codebase-details`, `egm-implementation-readiness`
* **Affected Scope:** Ítem 5 (líneas 348–351; ref. 159–160, 289)
* **Discrepancy Description**: En Astro 5 no existe `markdown.allowDangerousHtml` en el nivel raíz (la clave real es `markdown.remarkRehype: { allowDangerousHtml: false }`) y además no bloquea etiquetas `<script>`, `<iframe>`, `<svg>` o expresiones `{...}` dentro de `.mdx`, que se analizan como nodos JSX.
* **Rationale & Recommendation**: O bien migrar artículos v1 a Markdown puro (`.md`) con `markdown: { remarkRehype: { allowDangerousHtml: false } }` + bloques cercados ```` ```vega-lite ```` (como propuso la Etapa 8), o bien registrar un plugin remark/rehype explícito en `mdx()` que falle el build ante nodos JSX/HTML no permitidos.

### `[codebase-1-4]` Resolución rota de `heroImagePath` para `sharp` en `/og/[slug].png.ts` y falta de especificación VNode en Satori - Severity: Blocker
* **Reviewer Lens:** `egm-codebase-details`, `egm-implementation-readiness`
* **Affected Scope:** Ítems 17, 23 (líneas 396–399, 420–423; ref. 176)
* **Discrepancy Description**: `entry.data.heroImage` validado con `image()` produce un `ImageMetadata` cuyo `.src` es `/@fs/...` en `dev` y `/_astro/hero.<hash>.webp` en `build`, lo cual causa `ENOENT` si se pasa a `sharp()` en `src/lib/og.ts`. Además, `satori` se usa en `.ts` sin `react` instalado.
* **Rationale & Recommendation**: Especificar la resolución física en disco desde `path.dirname(entry.filePath)` (disponible en Astro 5 `CollectionEntry`) combinada con el nombre de archivo de portada en esa carpeta, e indicar explícitamente que `src/lib/og.ts` construye objetos VNode planos (`{ type, props }`) sin JSX ni React.

### `[codebase-1-5]` Conflictos en `public/_headers`: CSP bloquea tema inline, Pagefind WASM, Shiki y analítica; `immutable` en `/og/*` - Severity: Blocker
* **Reviewer Lens:** `egm-codebase-details`, `egm-implementation-readiness`, `egm-style`
* **Affected Scope:** Ítems 5, 8, 20, 22 (líneas 350, 360–363, 408–410, 416–418; contradice 216 y 295)
* **Discrepancy Description**: (a) La CSP sin directivas concretas bloqueará el script inline anti-FOUC de tema, el WASM/Web Worker de Pagefind (`'wasm-unsafe-eval'`, `worker-src`), los estilos inline `style="color:..."` de Shiki (`style-src 'self' 'unsafe-inline'`) y los dominios reales de Cloudflare Web Analytics y Umami Cloud; (b) `public/_headers` aplica `max-age=31536000, immutable` a `/og/*` (sin hash de contenido), contradiciendo las líneas 216 y 295.
* **Rationale & Recommendation**: Documentar el bloque exacto de directivas en `public/_headers` (incluyendo `HSTS`, `Permissions-Policy` concreta y `style-src` para Shiki), retirar script inline de tema y Pagefind en v1 (o aislar `public/theme-init.js` y regla `/buscar/*` con `'wasm-unsafe-eval'`), y usar TTL revalidable en `/og/*` dejando `immutable` solo en `/_astro/*`.

### `[codebase-1-6]` `src/integrations/generate-redirects.ts` no puede importar `astro:content` dentro de `astro:build:done` - Severity: Blocker
* **Reviewer Lens:** `egm-codebase-details`, `egm-implementation-readiness`
* **Affected Scope:** Ítem 18 (líneas 400–403)
* **Discrepancy Description**: `astro:build:done` corre en Node fuera del módulo virtual `astro:content`, por lo que el plan omite cómo obtiene los artículos publicados (`draft: false`, `shortLinks: true`).
* **Rationale & Recommendation**: Reemplazar toda la integración por un archivo estático `public/_redirects` con placeholders nativos `/x/:slug` y `/tt/:slug` (eliminando `generate-redirects.ts` y `manual-redirects.txt`), o bien especificar un lector de frontmatter en Node puro compartido con `verify`.

### `[style-1-1]` Agrupación ambigua de archivos en Ítems 19, 21 y 22 y desalineación del artículo semilla con E2E - Severity: Blocker
* **Reviewer Lens:** `egm-style`, `egm-implementation-readiness`
* **Affected Scope:** Ítems 19, 21, 22, 24 (líneas 404–406, 412–418, 424–426) y `Verification Plan` (línea 450)
* **Discrepancy Description**: (a) Se agrupan 3 hojas CSS (`global.css` sin mención previa en §4), 9 componentes (omitiendo prefijo `src/components/` en 8 de ellos y sin asignar props ni responsabilidades 1-a-1) y 7 páginas en tres oraciones; (b) el artículo semilla (Ítem 24) no especifica `draft: false` ni incluye un gráfico `<VegaChart />`, impidiendo ejecutar la prueba E2E de legibilidad a `375 px` en la línea 450.
* **Rationale & Recommendation**: Desagregar responsabilidades y contratos de props 1-a-1 para cada archivo de estilos, componente y página (incluyendo contenido mínimo de `/acerca/` y `/privacidad/`), e incluir un gráfico declarativo de demostración en el artículo semilla (`draft: false`).

### `[style-1-2]` Contradicciones y ambigüedades en `scripts/verify.mjs` y `Verification Plan` - Severity: Blocker
* **Reviewer Lens:** `egm-style`, `egm-implementation-readiness`, `egm-codebase-details`
* **Affected Scope:** Ítem 26 (líneas 432–435) y `Verification Plan` (líneas 446–452; ref. 200–207, 301)
* **Discrepancy Description**:
  1. Colisión terminológica en L448 (`"fuentes renderizadas"` vs. `"fuentes locales"` `.ttf` en L394/L398); severidad contradictoria en `10,000` archivos (advertencia en L301 vs. error bloqueante en L434/L448).
  2. La prueba negativa de L451 inspecciona `dist/sitemap-index.xml`, que nunca lista URLs de artículos (están en `dist/sitemap-*.xml`), y omite limpiar `dist/` antes de compilar.
  3. No especifica algoritmo de compresión (`zlib.gzipSync`), exclusión de `<script type="application/ld+json">`, delimitación del cuerpo (`data-article-body`), eliminación de `?query` al validar `_redirects` ni el uso de `npx wrangler dev` (dado que `astro preview` no aplica `_headers` ni `_redirects`).
* **Rationale & Recommendation**: Usar `"tipografías"` para `.ttf` y `"enlaces de fuentes (sources[])"` para referencias; definir cada verificación con su mecanismo exacto (`zlib.gzipSync`, `sharp().metadata()` o cabecera PNG IHDR, `dist/sitemap-*.xml`), aclarar severidad de `10,000` archivos y añadir `npx wrangler dev` al smoke test local.

### `[codebase-1-7]` Detalles incompletos en `src/lib/vega.ts` headless y carga de `/pagefind/*` en `buscar.astro` - Severity: Major
* **Reviewer Lens:** `egm-codebase-details`, `egm-implementation-readiness`
* **Affected Scope:** Ítems 15, 22 (líneas 388–391, 416–418; ref. 170)
* **Discrepancy Description**: (a) `vega.View.toSVG()` es `async`, requiere `{ renderer: 'none', loader }` con un `loader` bloqueado (validar solo `spec.data.url` en raíz omite `layer`/`concat`/`facet`/`transform`) y `width: 'container'` (L170) falla a `200px` en Node headless; falta `autosize: { type: 'fit', contains: 'padding' }` y `svg { max-width: 100%; height: auto }`; (b) si se mantiene `buscar.astro` con Pagefind, no se aclara cómo evitar que Vite intente resolver `/pagefind/pagefind-ui.js` durante `astro build` (`is:inline` o `/* @vite-ignore */`) ni las traducciones al español.
* **Rationale & Recommendation**: Fijar firma `async compileVegaLiteToSvg(spec): Promise<string>` con `renderer: 'none'`, `loader` bloqueado, ancho numérico `560` y contenedor de contraste claro; y retirar Pagefind en v1 (o documentar carga estática con `is:inline` y traducciones ES).

### `[readiness-1-2]` `Target Scope` incompleto y falta de origen reproducible para binarios (tipografías `.ttf` y `hero.webp`) - Severity: Major
* **Reviewer Lens:** `egm-implementation-readiness`, `egm-codebase-details`
* **Affected Scope:** Ítems 16, 24 y listado general (líneas 330–443)
* **Discrepancy Description**: Faltan archivos obligatorios en el inventario (`vitest.config.ts`, `src/env.d.ts` para `ImportMetaEnv` bajo `strict`, `package-lock.json`), y los binarios `PlusJakartaSans-*.ttf` (Ítem 16) y `hero.webp` (Ítem 24) carecen de fuente reproducible (por ejemplo, `@fontsource/plus-jakarta-sans` `.woff` soportado por Satori, y generación determinista de `hero.webp` con `sharp`).
* **Rationale & Recommendation**: Completar el inventario exacto de archivos y especificar un origen 100% reproducible para las tipografías de Satori y la portada semilla.

### `[readiness-1-3]` Contratos y decisiones de configuración sin cerrar (`wrangler.jsonc`, `articles.ts`, `<Image />`, `og.ts`, `site.ts`, vistas previas `noindex`) - Severity: Major
* **Reviewer Lens:** `egm-implementation-readiness`, `egm-codebase-details`, `egm-style`
* **Affected Scope:** Ítems 5, 6, 11, 14, 17, 20, 28 (líneas 348–355, 372–374, 384–386, 396–398, 408–410, 440–442)
* **Discrepancy Description**:
  * `wrangler.jsonc` omite `compatibility_date` literal y `assets.html_handling: "auto-trailing-slash"` (y barra final en rutas cortas).
  * `src/lib/articles.ts` clasifica como "funciones puras" funciones sin parámetros que leen `getCollection`, omite `timeZone: 'UTC'` en `formatSpanishDate` (provocando desfase de -1 día en zonas horarias de América para fechas `YYYY-MM-DD`), y omite pesos/desempate de `getRelatedArticles`.
  * `<Image />` en `ArticleLayout.astro` omite `format="webp"`, `sizes` y `width` acotado (`<= 1200`), dejando el fallback `src` en resolución original; tampoco define cómo se optimizan imágenes insertadas dentro del cuerpo del artículo.
  * Falta definir exactamente el `filter` de `@astrojs/sitemap`, temas Shiki, JSON-LD prop en `BaseLayout.astro`, dimensiones/colores de `renderDefaultOgPng()`/`renderArticleOgPng()`, textos exactos de las 4 categorías en `site.ts` y mecanismo exacto de `X-Robots-Tag: noindex` en vistas previas (`https://*.workers.dev/*` en `_headers` + `workers_dev: false`).
  * Ítem 28 mantiene el orden erróneo `draft: true -> npm run verify -> draft: false`.
* **Rationale & Recommendation**: Cerrar cada uno de estos parámetros literales y firmas en los ítems correspondientes y corregir el orden editorial en el Ítem 28.

### `[readiness-1-4]` Plan de pruebas unitarias y E2E sin casos concretos ni criterios observables - Severity: Major
* **Reviewer Lens:** `egm-implementation-readiness`, `egm-style`
* **Affected Scope:** Ítem 27 (líneas 436–438) y `Verification Plan` (líneas 444–452)
* **Discrepancy Description**: Faltan casos borde enumerados por archivo de prueba (límites 9/10/95/96 en `title`, 39/40/160/161 en `description`, `formatSpanishDate` en límite UTC, `getRelatedArticles` con 0 coincidencias, `data.url` anidado en `layer[]`, `renderDefaultOgPng()` `1200×630`), pruebas de los validadores puros de auditoría, mención de `tests/articles.test.ts` en L447 y criterios medibles con `curl -I` / viewports `375 px` y `1280 px` en E2E.
* **Rationale & Recommendation**: Enumerar happy path + edge cases por archivo de prueba y precisar los comandos y salidas esperadas en el `Verification Plan`.

### `[style-1-3]` Inconsistencias menores de estilo, locale, configuración de scripts y `astro.config.ts` - Severity: Nit
* **Reviewer Lens:** `egm-style`, `egm-codebase-details`, `egm-implementation-readiness`
* **Affected Scope:** Líneas 328, 334, 342, 346, 348, 354, 370, 382, 386, 390, 394, 402, 414, 418, 430, 438, 446, 450
* **Discrepancy Description**: Ruta local hardcodeada `/home/erick/Proyectos/TendenciasIA` en L328; `astro.config.mjs` vs. `astro.config.ts` para tipado estricto; `npx pagefind` redundante si `pagefind` está instalado (si se mantiene, usar `data-pagefind-body`/`data-pagefind-ignore`); inconsistencia de locale (`es-MX` en L189 vs. `es-ES` en L386) y de `sitemap.xml` vs. `sitemap-index.xml`; listas incompletas de diacríticos en L394/L438 (`ü` y mayúsculas acentuadas); calcos menores (`archivos a crear`, `bucle editorial`, `importaciones limpias`) y espaciado desigual antes de unidades (`375px` vs. `375 px`).
* **Rationale & Recommendation**: Normalizar redacción, unidades con espacio, lista completa de diacríticos, locale único, `astro.config.ts` y eliminar la ruta absoluta dependiente de máquina en L328.
