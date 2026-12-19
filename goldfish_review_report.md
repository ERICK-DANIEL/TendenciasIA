# Goldfish Annotated Review Report

**Status:** resolved
**Target:** `docs/designs/tendenciasia.md` (`1-458`, `full file`)
**Sources Consolidated:** `zoom_out_report.md` (Etapa 5), `comprehension_report.md` (Etapa 6), `critic_report.md` (Etapa 7), `intermediate_zoom_out_report.md` (Etapa 8), `implementation_readiness_report.md` (Etapa 9)

## Prioritized Findings & AI Suggestions

### Issue 1: Seguridad ineficaz en MDX (`allowDangerousHtml: false`) y protocolos no restringidos en `sources[].url` [`egm-zoom-out`, `egm-design`, `egm-codebase-details`, `egm-implementation-readiness`] - Severity: Blocker
*   **Affected Scope:** [Lines 89–92, 146, 158–160, 205, 289, 342, 350, 424–434](docs/designs/tendenciasia.md#L158-L160) (`Technical Plan §3`, `Non-Functional Requirements`, `Detailed Implementation Plan #3, #5, #24, #25, #26`)
*   **Discrepancy Description:** En Astro 5 no existe `markdown.allowDangerousHtml` en el nivel raíz (la opción real es `markdown.remarkRehype.allowDangerousHtml: false`) y solo bloquea HTML crudo en `.md`, no en `.mdx`, donde `<script>`, `<iframe>`, `<svg>`, `import`/`export` y `{...}` pasan como JSX/JS. Además, `z.string().url()` en `sources[]` acepta esquemas `javascript:` y `data:`.
*   **Rationale:** Mantener `@astrojs/mdx` en v1 solo para gráficos bajo demanda y `<Callout />` obliga a construir un validador AST personalizado y un escáner HTML post-build. En v1, usar Markdown puro (`index.md`) con `markdown: { remarkRehype: { allowDangerousHtml: false } }`, bloques cercados ```` ```vega-lite ```` procesados mediante un plugin `remark` determinista (`JSON.parse`, sin ejecución JS) y citas Markdown `>` elimina la superficie JSX/JS de raíz sin impedir agregar `@astrojs/mdx` en v2.
*   ***AI Suggestion:*** `PROPOSE FIX`
*   ***Justification:*** Corrige la vulnerabilidad en la capa de compilación con menos código y menos dependencias (`@astrojs/mdx` y `<Callout />` salen de v1), restringe `sources[].url` en Zod exclusivamente a `http:`/`https:` y conserva los gráficos Vega-Lite bajo demanda elegidos por el autor.
*   ***Proposed Edit:***
    *   Location: `Technical Plan §1, §2, §3, §5`, `Non-Functional Requirements` y `Detailed Implementation Plan #3, #5, #13, #15, #21, #24, #25`
    *   Change: Reemplazar `index.mdx` / `@astrojs/mdx` / `<Callout />` / `<VegaChart />` por artículos en Markdown puro (`index.md`), `markdown: { remarkRehype: { allowDangerousHtml: false } }` en `astro.config.ts`, bloques cercados ```` ```vega-lite ```` compilados en build por `src/lib/remark-vega-lite.ts`, y validación estricta `http:`/`https:` en `sources[].url` dentro de Zod.

### Issue 2: Contradicción de `draft: true` en `CUJ 4` vs. `§6` y orden erróneo de `npm run verify` [`egm-inventive-catalyst`, `egm-comprehension`, `egm-design`, `egm-structural`, `egm-zoom-out`, `egm-style`] - Severity: Blocker
*   **Affected Scope:** [Lines 58, 73–77, 96–97, 174, 200–207, 434, 442, 451](docs/designs/tendenciasia.md#L58-L77) (`CUJ 1`, `CUJ 4`, `Technical Plan §1, §6`, `Detailed Implementation Plan #26, #28`, `Verification Plan`)
*   **Discrepancy Description:** `CUJ 4` agrupa `draft: true` como error que hace fallar el build, contradiciendo `§6` (donde los borradores se excluyen de `dist/` sin fallar). Además, correr `npm run verify` antes de cambiar a `draft: false` impide validar en local el artículo que se va a publicar.
*   **Rationale:** Mantener una sola invariante (`astro build` excluye siempre `draft: true` de `dist/`) evita crear un segundo modo `verify:draft` y directorios paralelos con riesgo de fuga. El orden local correcto es redactar con `draft: true` -> revisar en `npm run dev` (que muestra borradores localmente) -> cambiar a `draft: false` -> ejecutar `npm run verify` sobre el `dist/` real -> `git push`.
*   ***AI Suggestion:*** `PROPOSE FIX`
*   ***Justification:*** Resuelve ambas contradicciones sin añadir ramas condicionales de compilación ni directorios extra.
*   ***Proposed Edit:***
    *   Location: `CUJ 1`, `CUJ 4`, diagrama de `Technical Plan §1`, `Technical Plan §6`, `Detailed Implementation Plan #28` y `Verification Plan`
    *   Change: Fijar la secuencia `draft: true -> npm run dev -> cambiar a draft: false -> npm run verify -> git push` y separar en `CUJ 4` los errores bloqueantes (YAML/Zod/imagen/fuentes) frente a la exclusión esperada de borradores `draft: true` (fallando solo si un borrador aparece en `dist/`).

### Issue 3: Campo reservado `slug` en Astro 5 (`glob()`), falta de unicidad y esquema sin desacoplar para Vitest [`egm-design`, `egm-comprehension`, `egm-zoom-out`, `egm-codebase-details`, `egm-implementation-readiness`] - Severity: Blocker
*   **Affected Scope:** [Lines 126–154, 340–346, 380–383, 436–438](docs/designs/tendenciasia.md#L126-L154) (`Technical Plan §2`, `Detailed Implementation Plan #3, #4, #13, #27`)
*   **Discrepancy Description:** Declarar `slug` en Zod con el cargador `glob()` de Astro 5 dispara `ContentSchemaContainsSlugError`, duplica el slug presente en `YYYY-MM-DD-<slug-ascii>/` sin validar correspondencia ni unicidad, y `vitest run` falla al importar `src/content.config.ts` (`astro:content`) sin `vitest.config.ts`.
*   **Rationale:** Derivar el slug canónico exclusivamente desde el nombre de carpeta `YYYY-MM-DD-<slug-ascii>/index.md` mediante `generateId` en `glob()` (validando patrón `^[a-z0-9]+(?:-[a-z0-9]+)*$` y unicidad al cargar la colección) establece una sola fuente de verdad. Extraer el esquema puro a `src/lib/content-schema.ts` y añadir `vitest.config.ts` (`getViteConfig()`) permite probar Zod y utilidades sin acoplarse al módulo virtual `astro:content`.
*   ***AI Suggestion:*** `PROPOSE FIX`
*   ***Justification:*** Evita un error de compilación garantizado en Astro 5 y un fallo inmediato de `vitest run`.
*   ***Proposed Edit:***
    *   Location: `Technical Plan §2` y `Detailed Implementation Plan` (añadir `vitest.config.ts` y `src/lib/content-schema.ts`, actualizar `src/content.config.ts` y `tests/articles.test.ts`)
    *   Change: Eliminar `slug` del frontmatter Zod, derivarlo y validarlo vía `generateId` en `glob()` (exigiendo carpeta `YYYY-MM-DD-<slug-ascii>` y unicidad global), mover `baseContentSchema` a `src/lib/content-schema.ts` (usando `astro/zod`) y añadir `vitest.config.ts` con `getViteConfig()`.

### Issue 4: Ausencia de partición en fases incrementales y agrupación ambigua en `Detailed Implementation Plan` [`egm-implementation-readiness`, `egm-codebase-details`, `egm-style`] - Severity: Blocker
*   **Affected Scope:** [Lines 326–443](docs/designs/tendenciasia.md#L326-L443) (`Detailed Implementation Plan`, Ítems 1–28, especialmente Ítems 19, 21, 22, 24)
*   **Discrepancy Description:** El plan lista 28 bloques (>50 archivos) en una sola secuencia sin hitos intermedios verificables, agrupa múltiples hojas CSS, 9 componentes y 7 páginas en oraciones únicas sin contrato 1-a-1 (introduciendo `global.css` sin mención previa), y omite un gráfico de demostración y `draft: false` en el artículo semilla pese a exigir verificarlo en el E2E.
*   **Rationale:** `implementation-readiness-standard.md` exige fases incrementales con puntos de control verificables y asignación inequívoca de archivo a responsabilidad.
*   ***AI Suggestion:*** `PROPOSE FIX`
*   ***Justification:*** Permite implementar y verificar el repositorio en 4 entregas limpias sin ambigüedad de props, rutas ni activos.
*   ***Proposed Edit:***
    *   Location: `Detailed Implementation Plan` (líneas 326–452)
    *   Change: Dividir en 4 fases explícitas con comando de verificación al cierre de cada fase (Fase 1: base Astro/Wrangler/esquema/datos + `npm run check`; Fase 2: `articles`/`vega`/`og` + pruebas `npm test`; Fase 3: CSS nativo/layouts/componentes/páginas/endpoints/artículo semilla con bloque `vega-lite` y `draft: false` + `npm run build`; Fase 4: `public/_headers`, `public/_redirects`, `scripts/audit-dist.mjs`, skill de Gemini y `README.md` + `npm run verify` y `npx wrangler dev`). Desagregar cada archivo de estilos, componentes y páginas 1-a-1 con sus props y responsabilidades.

### Issue 5: Dependencias obligatorias faltantes, `Target Scope` incompleto y origen de binarios [`egm-codebase-details`, `egm-implementation-readiness`, `egm-style`] - Severity: Blocker
*   **Affected Scope:** [Lines 330–346, 392–394, 424–426, 440–442](docs/designs/tendenciasia.md#L340-L346) (`Detailed Implementation Plan #3, #4, #16, #24, #28`)
*   **Discrepancy Description:** `package.json` omite `@astrojs/check` (requerido por `astro check`), no separa `dependencies` vs. `devDependencies` ni fija rangos mayores (`astro@^5`), faltan `vitest.config.ts`, `src/env.d.ts` y `package-lock.json` en el inventario, y las fuentes `PlusJakartaSans-*.ttf` junto con `hero.webp` carecen de origen reproducible.
*   **Rationale:** Sin `@astrojs/check`, `astro check` falla en CI; sin `src/env.d.ts`, `import.meta.env.PUBLIC_*` falla bajo `astro/tsconfigs/strict`; y sin fuente reproducible para tipografías y portada semilla, una sesión limpia no puede completar el build.
*   ***AI Suggestion:*** `PROPOSE FIX`
*   ***Justification:*** Usar `@fontsource/plus-jakarta-sans` (leyendo sus archivos `.woff` compatibles con Satori desde `node_modules`) elimina binarios huérfanos sin origen en Git; generar `hero.webp` semilla de forma determinista con `sharp` (o documentar su creación reproducible) cierra el vacío de implementación; y usar `npx wrangler rollback` / `npx wrangler dev` (o `wrangler` en `devDependencies`) cierra el prerrequisito de Wrangler.
*   ***Proposed Edit:***
    *   Location: `Detailed Implementation Plan` (`package.json`, inventario de archivos, `og.ts`, artículo semilla, `README.md`)
    *   Change: Separar `dependencies` (`astro@^5`, `@astrojs/sitemap`, `@astrojs/rss`, `sharp`, `vega`, `vega-lite`, `satori`, `@resvg/resvg-js`, `@fontsource/plus-jakarta-sans`, `unist-util-visit`, `yaml`) y `devDependencies` (`@astrojs/check`, `typescript`, `vitest`, `wrangler`). Añadir `vitest.config.ts`, `src/env.d.ts` y `package-lock.json` al inventario; reemplazar archivos `.ttf` sueltos por la lectura de `.woff` desde `@fontsource/plus-jakarta-sans` (con soporte completo de `á, é, í, ó, ú, ü, ñ, Á, É, Í, Ó, Ú, Ü, Ñ, ¿, ¡`); y especificar generación reproducible del `hero.webp` semilla (`1200×630`) con `sharp`.

### Issue 6: Resolución física rota de `heroImage` para `sharp` en `/og/[slug].png.ts` y VNodes de Satori [`egm-design`, `egm-codebase-details`, `egm-implementation-readiness`] - Severity: Blocker
*   **Affected Scope:** [Lines 173–178, 396–399, 420–423](docs/designs/tendenciasia.md#L173-L178) (`Technical Plan §3`, `Detailed Implementation Plan #17, #23`)
*   **Discrepancy Description:** `entry.data.heroImage` (validado con `image()`) entrega `ImageMetadata` cuyo `.src` es `/@fs/...` en `dev` y `/_astro/hero.<hash>.webp` en `build`, lo que provoca `ENOENT` en `sharp()`. Además, `satori` se invoca en `.ts` sin `react` instalado.
*   **Rationale:** En Astro 5, `entry.filePath` expone la ruta física del archivo de contenido (`src/content/articulos/YYYY-MM-DD-<slug>/index.md`), permitiendo resolver la portada física en disco leyendo el nombre de archivo crudo del frontmatter junto a `path.dirname(entry.filePath)`. Satori acepta objetos VNode planos (`{ type, props: { style, children } }`) sin JSX ni React.
*   ***AI Suggestion:*** `PROPOSE FIX`
*   ***Justification:*** Garantiza que `src/pages/og/[slug].png.ts` y `tests/og.test.ts` funcionen de forma idéntica en `dev`, `build` y pruebas unitarias.
*   ***Proposed Edit:***
    *   Location: `Technical Plan §3` y `Detailed Implementation Plan` (`src/lib/og.ts`, `src/pages/og/[slug].png.ts`)
    *   Change: Especificar la resolución del archivo físico mediante `path.resolve(path.dirname(entry.filePath), rawHeroImage)` (leyendo `rawHeroImage` del frontmatter o convención validada), precisar objetos VNode planos para Satori sin React/JSX, fijar dimensiones/calidad de la miniatura (`440×440 px`, `fit: 'cover'`, JPEG calidad `80`) y especificar el diseño mínimo de `renderDefaultOgPng()`.

### Issue 7: Conflictos en `public/_headers` (CSP bloqueando tema inline, Pagefind WASM, Shiki y analítica) y caché `immutable` en `/og/*` [`egm-zoom-out`, `egm-inventive-catalyst`, `egm-comprehension`, `egm-design`, `egm-codebase-details`, `egm-implementation-readiness`, `egm-style`] - Severity: Blocker
*   **Affected Scope:** [Lines 83, 107, 183, 190, 216, 290, 295, 360–363, 406–418](docs/designs/tendenciasia.md#L216) (`Technical Plan §4, §7`, `Non-Functional Requirements`, `Detailed Implementation Plan #8, #19, #20, #22`)
*   **Discrepancy Description:** (a) La CSP genérica bloquea el `<script>` inline de `[data-theme]`, el WASM/Worker de Pagefind, los estilos inline `style="color:..."` de Shiki y los dominios reales de analítica; (b) `Pagefind` (`/buscar.astro`) y el conmutador manual `[data-theme]` no están respaldados por ningún `Goal` ni `CUJ`; (c) aplicar `max-age=31536000, immutable` a `/og/*` (sin hash) congela tarjetas sociales tras editar un artículo y contradice las líneas 216 y 295.
*   **Rationale:** Retirar `Pagefind` (`/buscar.astro`) y el selector manual `[data-theme]` (junto con su script inline) de v1 —usando únicamente CSS nativo `color-scheme: light dark` y `@media (prefers-color-scheme: dark)`, y moviendo la búsqueda estática a `Future Improvements` (>25–30 artículos)— elimina el conflicto con WASM y `'unsafe-inline'` en `script-src`. Documentar las directivas literales de `public/_headers` (incluyendo `style-src 'self' 'unsafe-inline'` para Shiki, dominios explícitos de Cloudflare Web Analytics y Umami Cloud, `HSTS`, `Permissions-Policy` concreta y `https://*.workers.dev/*` con `X-Robots-Tag: noindex`) más `Cache-Control: public, max-age=3600, stale-while-revalidate=86400` en `/og/*` (dejando `immutable` solo en `/_astro/*`) cierra todos los fallos de producción.
*   ***AI Suggestion:*** `PROPOSE FIX`
*   ***Justification:*** Resuelve simultáneamente el bloqueador de CSP, la contradicción de caché en `/og/*`, la falta de `noindex` en vistas previas y dos violaciones YAGNI señaladas en Etapas 5 y 8.
*   ***Proposed Edit:***
    *   Location: `Technical Plan §1, §4, §6, §7`, `Non-Functional Requirements`, `Future Improvements` y `Detailed Implementation Plan`
    *   Change: Retirar `pagefind`, `src/pages/buscar.astro`, `[data-theme]` y el script inline anti-FOUC de v1 (mover búsqueda a `Future Improvements`); fijar `color-scheme: light dark` + `@media (prefers-color-scheme: dark)` en `tokens.css`; detallar las directivas exactas de `public/_headers` (CSP con `script-src 'self' https://static.cloudflareinsights.com https://cloud.umami.is`, `connect-src 'self' https://cloudflareinsights.com https://api-gateway.umami.dev https://cloud.umami.is`, `style-src 'self' 'unsafe-inline'`, `HSTS`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`); añadir regla `https://*.workers.dev/*` con `X-Robots-Tag: noindex`; aplicar `immutable` solo en `/_astro/*` y `public, max-age=3600, stale-while-revalidate=86400` en `/og/*`.

### Issue 8: Reemplazo de `generate-redirects.ts`, `manual-redirects.txt` y `shortLinks` por `public/_redirects` paramétrico [`egm-zoom-out`, `egm-inventive-catalyst`, `egm-codebase-details`, `egm-implementation-readiness`, `egm-design`] - Severity: Blocker
*   **Affected Scope:** [Lines 106, 128, 148, 207, 213–215, 350, 376–378, 382, 400–402, 434](docs/designs/tendenciasia.md#L213-L215) (`Technical Plan §1, §2, §6, §7`, `Detailed Implementation Plan #5, #12, #13, #18, #26`)
*   **Discrepancy Description:** `src/integrations/generate-redirects.ts` no puede importar `astro:content` dentro de `astro:build:done`, genera `2×N` reglas estáticas consumiendo el límite de 2,000 reglas de Cloudflare y no cubre la ruta corta de portada para la biografía de TikTok (`/tt`).
*   **Rationale:** Cloudflare Workers with Static Assets soporta placeholders nativos en `public/_redirects`. Tres líneas estáticas cubren todo el catálogo en espacio `O(1)` (con reglas manuales `301` ubicadas siempre antes de las reglas paramétricas para respetar el orden de evaluación de Cloudflare).
*   ***AI Suggestion:*** `PROPOSE FIX`
*   ***Justification:*** Elimina un bloqueador de implementación, una integración de build entera, un archivo auxiliar y un campo booleano innecesario en Zod.
*   ***Proposed Edit:***
    *   Location: `Technical Plan §1, §2, §7`, `CUJ 2`, `CUJ 3` y `Detailed Implementation Plan`
    *   Change: Eliminar `shortLinks` de Zod, `src/data/manual-redirects.txt` y `src/integrations/generate-redirects.ts`. Crear `public/_redirects` con redirecciones manuales `301` arriba y las reglas paramétricas debajo (`/tt /?utm_source=tiktok&utm_medium=social 302`, `/tt/:slug /articulos/:slug/?utm_source=tiktok&utm_medium=social 302`, `/x/:slug /articulos/:slug/?utm_source=x&utm_medium=social 302`, documentando además que en X puede compartirse la URL directa con UTM para ahorrar un salto `302` tras `t.co`, y que `/x/` y `/tt/` permanecen permitidos en `robots.txt` y excluidos del sitemap).

### Issue 9: Ausencia de sección `## Risks & Mitigations` y formato no conforme en `## Alternatives Considered` [`egm-structural`, `egm-design`, `egm-style`, `egm-zoom-out`] - Severity: Blocker
*   **Affected Scope:** [Lines 222–310](docs/designs/tendenciasia.md#L222-L310) (`## Alternatives Considered`, `## Non-Functional Requirements`)
*   **Discrepancy Description:** Falta la sección obligatoria `## Risks & Mitigations` exigida por `feature-spec-standard.md` (omitiendo pérdida de UTM en WebViews, tope de 100k eventos/mes y 6 meses de retención de Umami Cloud Free, binarios nativos `@resvg/resvg-js`/`sharp`, errores Vega-Lite LLM, coste `O(N)` de build y fricción en ediciones desde móvil). Además, 9 de 10 alternativas usan el prefijo en inglés `"Rejected by author:"` sin enlace y presentan razones circulares (Alternativas B e I).
*   **Rationale:** Cumplir *The Alternatives Rule* y *Risks & Limits* exige motivos técnicos/de alcance concretos en español uniforme y una sección dedicada de riesgos con mitigación y degradación aceptada.
*   ***AI Suggestion:*** `PROPOSE FIX`
*   ***Justification:*** Cierra dos bloqueadores directos de `feature-spec-standard.md` sin inflar el documento (podando además la repetición literal entre `Technical Plan` y `Non-Functional Requirements`).
*   ***Proposed Edit:***
    *   Location: `## Alternatives Considered`, `## Non-Functional Requirements` y nueva sección `## Risks & Mitigations`
    *   Change: Reescribir las 10 entradas de `Alternatives Considered` en español directo centradas en compromisos técnicos/de alcance (eliminando `"Rejected by author:"`); añadir `## Risks & Mitigations` con tabla de riesgo, impacto y mitigación (incluyendo Umami 100k eventos/mes, WebViews, `@resvg/resvg-js` en Linux x64, Vega-Lite, `O(N)` build >5 min/>200 artículos y ediciones urgentes desde móvil); añadir `_redirects` (2,000 estáticas / 100 dinámicas), Umami Cloud Free y 1 build concurrente a la tabla de límites de `Non-Functional Requirements` y compactar las repeticiones con `Technical Plan`.

### Issue 10: Desacoplamiento y precisión de `scripts/audit-dist.mjs`, límites de imágenes fuente en Git y `Verification Plan` [`egm-zoom-out`, `egm-inventive-catalyst`, `egm-design`, `egm-codebase-details`, `egm-implementation-readiness`, `egm-style`] - Severity: Blocker
*   **Affected Scope:** [Lines 30, 75, 100–108, 165, 198–207, 301–304, 342, 432–438, 444–452](docs/designs/tendenciasia.md#L198-L207) (`Goals`, `CUJ 4`, `Technical Plan §1, §3, §6`, `Detailed Implementation Plan #3, #26, #27`, `Verification Plan`)
*   **Discrepancy Description:** `scripts/verify.mjs` mezcla orquestación de build con auditoría artesanal, no limita el peso de imágenes fuente en `src/content/articulos/` (permitiendo inflar Git hacia 500 MB), presenta contradicción en la severidad de `10,000` archivos (aviso en L301 vs. bloqueo en L434/L448), confunde `"fuentes"` (tipografías `.ttf` vs. `sources[]`), omite `dist/sitemap-*.xml`, `zlib.gzipSync`, exclusión de JSON-LD y `npx wrangler dev` (porque `astro preview` no aplica `_headers` ni `_redirects`), y el plan de pruebas unitarias no enumera casos borde.
*   **Rationale:** Orquestar en `package.json` (`"verify": "npm run check && npm test && npm run build && node scripts/audit-dist.mjs"`) y enfocar `scripts/audit-dist.mjs` en comprobaciones concretas y deterministas elimina duplicación y ambigüedades.
*   ***AI Suggestion:*** `PROPOSE FIX`
*   ***Justification:*** Hace ejecutable y verificable cada puerta de calidad sin falsos positivos ni huecos de regresión.
*   ***Proposed Edit:***
    *   Location: `Goals`, `CUJ 4`, `Technical Plan §1, §3, §6`, `Detailed Implementation Plan #3, #26, #27` y `Verification Plan`
    *   Change: Componer `npm run verify` en `package.json` (`rm -rf dist && npm run check && npm test && npm run build && node scripts/audit-dist.mjs`). Definir `scripts/audit-dist.mjs` sobre 6 puertas exactas: (1) imágenes fuente en `src/content/articulos/` (aviso `>500 KB`, bloqueo `>1.5 MB`), (2) WebP emitidos en `dist/_astro/` (aviso `>250 KB`, bloqueo `>500 KB`), (3) aislamiento de `draft: true` en `dist/articulos/`, `dist/og/`, `dist/sitemap-*.xml`, `dist/rss.xml`, `dist/index.html` y `dist/categorias/`, (4) `dist/og/<slug>.png` existente con `1200×630` (vía `sharp().metadata()` o cabecera PNG IHDR) y `<500 KB` + meta tags obligatorios (`<html lang="es">`, `canonical`, `og:*`, `twitter:card`) y ausencia de etiquetas prohibidas dentro de `[data-article-body]`, (5) presupuesto de JS local `<50 KB` vía `zlib.gzipSync` excluyendo `application/ld+json`, y (6) existencia de `404.html`, `robots.txt`, `rss.xml`, `sitemap-index.xml`, `acerca/index.html`, `privacidad/index.html` + aviso a `>=10,000` archivos (bloqueo en `>=18,000`). Añadir casos borde concretos en `tests/*.test.ts`, usar `"tipografías"` vs. `"enlaces de fuentes (sources[])"`, y añadir `npx wrangler dev` y `curl -I` al `Verification Plan`.

### Issue 11: Defectos técnicos en `Vega-Lite` headless y contraste en modo oscuro [`egm-zoom-out`, `egm-inventive-catalyst`, `egm-design`, `egm-codebase-details`, `egm-implementation-readiness`, `egm-style`] - Severity: Major
*   **Affected Scope:** [Lines 167–171, 183, 388–391, 406, 438](docs/designs/tendenciasia.md#L167-L171) (`Technical Plan §3, §4`, `Detailed Implementation Plan #15, #19, #27`)
*   **Discrepancy Description:** `width: 'container'` (L170) degrada a `200px` en Node headless; revisar solo `spec.data.url` en raíz deja abiertas URLs externas en `layer`/`concat`/`facet`/`datasets`/`transform`; `view.toSVG()` es `async` y requiere `{ renderer: 'none', loader }`; y el fondo transparente vuelve ilegibles ejes y textos oscuros en modo oscuro.
*   **Rationale:** Fijar ancho numérico (`560`) con `autosize: { type: 'fit', contains: 'padding' }`, `renderer: 'none'`, un `vega.loader` bloqueado que lance error ante toda lectura HTTP/de disco, y una superficie clara fija en el contenedor `<figure class="vega-chart">` de `prose.css` resuelve todos los defectos en un solo lugar.
*   ***AI Suggestion:*** `PROPOSE FIX`
*   ***Justification:*** Evita fallos de renderizado en Node, cierra la fuga de red en build y garantiza contraste en modo claro y oscuro sin mantener dos temas de Vega.
*   ***Proposed Edit:***
    *   Location: `Technical Plan §3` y `Detailed Implementation Plan` (`src/lib/vega.ts`, `src/lib/remark-vega-lite.ts`, `src/styles/prose.css`, `tests/vega.test.ts`)
    *   Change: Eliminar `width: 'container'`; fijar firma `async compileVegaLiteToSvg(spec): Promise<string>` con `width: 560`, `autosize: { type: 'fit', contains: 'padding' }`, `{ renderer: 'none', loader }` bloqueado + recorrido recursivo rechazando cualquier clave `url` en `data`; estilizar `<figure class="vega-chart">` con fondo claro fijo y `svg { max-width: 100%; height: auto; }`; añadir prueba en `tests/vega.test.ts` con etiquetas largas en español y `data.url` anidado en `layer[]`.

### Issue 12: Parámetros sin cerrar en `wrangler.jsonc`, `astro.config.ts`, `articles.ts`, `<Image />`, `site.ts`, `SKILL.md` y DNS `www` [`egm-comprehension`, `egm-design`, `egm-codebase-details`, `egm-implementation-readiness`, `egm-style`] - Severity: Major
*   **Affected Scope:** [Lines 123–128, 178, 192–196, 211–212, 348–355, 372–374, 384–386, 408–410, 428–430, 440–442](docs/designs/tendenciasia.md#L348-L355) (`Technical Plan §2, §5, §7`, `Detailed Implementation Plan #5, #6, #11, #14, #20, #25, #28`)
*   **Discrepancy Description:** Faltan `compatibility_date` literal (`"2026-12-17"`), `html_handling: "auto-trailing-slash"` y `workers_dev: false` en `wrangler.jsonc`; el registro DNS proxied (`AAAA 100::`) para `www` en Cloudflare Rules; la tabla completa de topología de rutas v1 en `§2` (incluyendo `/categorias/<categoria>/`, `/acerca/`, `/privacidad/`, `/og/<slug>.png`, `/404.html`, `/tt`, `/tt/:slug`, `/x/:slug`); `timeZone: 'UTC'` en `formatSpanishDate` y pesos exactos en `getRelatedArticles`; `format="webp"`, `sizes` y `width={1200}` en `<Image />` (más política de optimización de imágenes Markdown en el cuerpo); entorno/invocación explícita de `.gemini/skills/tendenciasia-redactor/SKILL.md` (eliminando la copia duplicada `references/content_contract.md` para leer `src/lib/content-schema.ts` y `src/data/site.ts` directamente); y uso de `astro.config.ts` con `filter` explícito en `@astrojs/sitemap` (`/404/`) y temas Shiki concretos.
*   **Rationale:** Cerrar cada parámetro evita decisiones ad-hoc durante la implementación y bugs silenciosos (como el desfase de -1 día en fechas UTC en América).
*   ***AI Suggestion:*** `PROPOSE FIX`
*   ***Justification:*** Completa los contratos sin agregar complejidad arquitectónica.
*   ***Proposed Edit:***
    *   Location: `Technical Plan §2, §5, §7` y `Detailed Implementation Plan` (Ítems de configuración, `articles.ts`, `ArticleLayout.astro`, `SKILL.md`, `README.md`)
    *   Change: Añadir tabla completa de topología de rutas v1 en `§2`; fijar valores literales en `wrangler.jsonc` (`compatibility_date: "2026-12-17"`, `html_handling: "auto-trailing-slash"`, `workers_dev: false`) y documentar DNS proxied `AAAA 100::` para `www` en Cloudflare Rules/DNS; migrar a `astro.config.ts` con `filter` en sitemap y temas Shiki (`github-light`/`github-dark`); aclarar la invocación de `.gemini/skills/tendenciasia-redactor/SKILL.md` desde Antigravity/Gemini CLI leyendo `src/lib/content-schema.ts` y `src/data/site.ts` sin duplicar `content_contract.md`; precisar funciones de `articles.ts` (`timeZone: 'UTC'`, pesos `+3` categoría / `+2` etiqueta / desempate `pubDate` descendente), props de `<Image />` (`format="webp"`, `widths={[640, 1200]}`, `sizes`, `width={1200}`), textos exactos de las 4 categorías en `site.ts` y prop opcional `jsonLd` en `BaseLayout.astro`.

### Issue 13: Control de altitud (Anti-Weeds), jerarquía H2/H3, enlaces a documentación y pulido editorial [`egm-zoom-out`, `egm-structural`, `egm-style`, `egm-comprehension`] - Severity: Major
*   **Affected Scope:** [Lines 1–325, 328–458](docs/designs/tendenciasia.md#L79-L325) (`FeatureRange` y `DetailedRange`)
*   **Discrepancy Description:** (a) `Technical Plan` duplica detalles de código y nombres de archivo de `Detailed Implementation Plan` y repite reglas en `Non-Functional Requirements`; (b) `### Additional Resources` y `### Future Improvements` son `H3` bajo NFRs en vez de `H2`; (c) calcos erróneos (`"Descarga de medios a R2"` -> `"Migración de medios a R2"`, `"superficie de seguridad"` -> `"superficie de ataque"`), afirmaciones no calibradas (`"100% local"`, `"bloquean"`, `"rápida"`, `"de inmediato"`, `"sin fricción"`, `"Restauración en segundos"`), jerga interna (`"los 7 revisores Goldfish"`), inconsistencia `sitemap.xml`/`sitemap-index.xml`, ruta local `/home/erick/Proyectos/TendenciasIA` en L328 y higiene Markdown (`MD022`/`MD032`, unidades con espacio `375 px`, diacríticos completos).
*   **Rationale:** Elevar `Technical Plan` a nivel arquitectónico, promover los encabezados de cierre a `H2`, corregir calcos técnicos y añadir referencias oficiales mínimas deja el documento autocontenido y claro.
*   ***AI Suggestion:*** `PROPOSE FIX`
*   ***Justification:*** Mejora la claridad, elimina contradicciones y asegura cumplimiento estructural sin cambiar la arquitectura acordada.
*   ***Proposed Edit:***
    *   Location: Todo `docs/designs/tendenciasia.md`
    *   Change: Podar código/firmas literales de `Technical Plan` (dejándolas en `Detailed Implementation Plan`), promover `## Additional Resources` y `## Future Improvements` a `H2`, corregir los calcos y frases no calibradas, unificar `sitemap-index.xml`, retirar la ruta absoluta local de L328, eliminar jerga interna de `Additional Resources`, normalizar espaciado Markdown/unidades y enlazar documentación oficial de Astro, Cloudflare Workers Static Assets, Vega-Lite, Satori y Umami Cloud en `Additional Resources`.

### Issue 14: Elección del locale único de fechas y `og:locale` (`es-MX` vs. `es-ES`) [`egm-zoom-out`, `egm-comprehension`, `egm-structural`, `egm-style`, `egm-implementation-readiness`, `egm-codebase-details`] - Severity: Major
*   **Affected Scope:** [Lines 178, 189, 386](docs/designs/tendenciasia.md#L189) (`Technical Plan §3, §4`, `Detailed Implementation Plan #14`)
*   **Discrepancy Description:** La línea 189 deja abierto `Intl.DateTimeFormat('es-MX', ...)` o `'es-ES'`, mientras que las líneas 178 y 386 fijan `og:locale="es_ES"` y `'es-ES'`.
*   **Rationale:** El documento no puede quedar con dos locales contradictorios, pero elegir variante regional (`es-MX` / `es_MX` vs. `es-ES` / `es_ES`) es una preferencia editorial del autor que no está decidida en `concepts_brief.md`.
*   ***AI Suggestion:*** `ESCALATE`
*   ***Justification:*** Requiere confirmación del autor sobre si prefiere unificar todo el sitio en español de México (`es-MX` / `es_MX`) o español de España (`es-ES` / `es_ES`).
*   ***Proposed Edit:***
    *   Location: Líneas 178, 189 y 386
    *   Change: Pendiente de decisión del autor: fijar un único par (`es-MX` + `es_MX` o `es-ES` + `es_ES`) en todas las referencias de formato de fecha y `og:locale`.

### Issue 15: Propuesta de eliminar Cloudflare Web Analytics para dejar solo Umami Cloud Free [`egm-zoom-out`] - Severity: Nit
*   **Affected Scope:** [Lines 118–120, 217–219, 290, 362](docs/designs/tendenciasia.md#L217-L219) (`Technical Plan §1, §7`, `Non-Functional Requirements`, `Detailed Implementation Plan #8`)
*   **Discrepancy Description:** `egm-zoom-out` sugiere prescindir del beacon RUM de Cloudflare Web Analytics y operar solo con Umami Cloud Free en v1 para ahorrar una petición externa y una regla CSP.
*   **Rationale:** Reducir telemetría en cliente simplifica la CSP, pero dejar solo Umami Cloud Free crea un punto ciego total durante picos virales.
*   ***AI Suggestion:*** `CONTEST`
*   ***Justification:*** Evidencia en el repositorio: (1) `concepts_brief.md` (líneas 57, 90 y 125) fijó explícitamente la combinación de Cloudflare Web Analytics + Umami Cloud Free; (2) como señaló `egm-design` en `critic_report.md` (`design-1-6`), Umami Cloud Free (plan Hobby) pausa la recolección al cruzar 100,000 eventos/mes y borra historial a los 6 meses. Mantener Cloudflare Web Analytics sin cookies garantiza Core Web Vitals y conteo agregado de tráfico durante picos virales que excedan el techo de Umami.
*   ***Proposed Edit:***
    *   Location: N/A (se conserva la combinación y se documenta esta complementariedad en `Risks & Mitigations`)
    *   Change: Ninguno sobre la retirada de Cloudflare Web Analytics.

### Issue 16: Propuesta de diferir `Vega-Lite` fuera de v1 hasta el primer artículo con gráfico [`egm-zoom-out`] - Severity: Major
*   **Affected Scope:** [Lines 48, 167–171, 266–270, 342, 388–390](docs/designs/tendenciasia.md#L167-L171) (`Open Questions`, `Technical Plan §3`, `Alternatives Considered H`, `Detailed Implementation Plan #3, #15`)
*   **Discrepancy Description:** `egm-zoom-out` (Etapa 5 #8) sugiere posponer la incorporación de `vega`/`vega-lite` hasta después de v1 para reducir `node_modules`.
*   **Rationale:** Diferir Vega-Lite reduce dependencias iniciales, pero elimina una capacidad explícitamente aprobada por el autor en v1.
*   ***AI Suggestion:*** `CONTEST`
*   ***Justification:*** Evidencia en el repositorio: `concepts_brief.md` (líneas 10, 46, 88 y 124) y `docs/designs/tendenciasia.md` (línea 48) recogen la decisión explícita del autor de soportar gráficos declarativos sencillos bajo demanda en v1 usando Vega-Lite compilado a SVG estático. Los fallos técnicos concretos de Vega-Lite (`width: 'container'`, `loader` sin bloquear, contraste oscuro) sí se corrigen en el Issue 11.
*   ***Proposed Edit:***
    *   Location: N/A (se mantiene Vega-Lite en v1 con las correcciones del Issue 11)
    *   Change: Ninguno sobre diferir Vega-Lite.

### Issue 17: Elementos menores YAGNI (`schemaVersion` y `estimateReadingTimeMinutes`) y mitigación de `@resvg/resvg-js` [`egm-zoom-out`, `egm-inventive-catalyst`] - Severity: Nit
*   **Affected Scope:** [Lines 135, 177, 309, 382, 386](docs/designs/tendenciasia.md#L135) (`Technical Plan §2, §3`, `Non-Functional Requirements`, `Detailed Implementation Plan #13, #14`)
*   **Discrepancy Description:** `schemaVersion: literal(1)` y `estimateReadingTimeMinutes(body)` no están motivados por ningún `Goal` ni `CUJ`; y `package-lock.json` generado fuera de Linux x64 puede omitir binarios opcionales de `@resvg/resvg-js`.
*   **Rationale:** Retirar campos/funciones sin requisito en v1 reduce mantenimiento, y documentar la verificación `npm ci` en Linux x64 (o alternativa `@resvg/resvg-wasm` en `Risks & Mitigations`) cubre el riesgo de despliegue.
*   ***AI Suggestion:*** `PROPOSE FIX`
*   ***Justification:*** Limpieza de bajo riesgo alineada con el estándar de simplicidad.
*   ***Proposed Edit:***
    *   Location: `Technical Plan §2, §3`, `Risks & Mitigations`, `Detailed Implementation Plan #13, #14, #20`
    *   Change: Eliminar `schemaVersion` del esquema Zod (Zod soporta evolución por campos opcionales/defaults) y eliminar `estimateReadingTimeMinutes` de v1; añadir en `Risks & Mitigations` y `Verification Plan` la validación del `package-lock.json` sobre Linux x64 (con `@resvg/resvg-wasm` como plan de contingencia si fallara el binario nativo en Cloudflare Workers Builds).

### Issue 18: Elección concreta de monitor HTTP externo (`UptimeRobot` vs. `Better Stack`) [`egm-structural`] - Severity: Nit
*   **Affected Scope:** [Lines 220, 309](docs/designs/tendenciasia.md#L220) (`Technical Plan §7`, `Non-Functional Requirements`)
*   **Discrepancy Description:** El documento deja abierta la elección entre `UptimeRobot o Better Stack` como monitor externo gratuito.
*   **Rationale:** Es un servicio SaaS externo de monitoreo HTTP fuera del código del repositorio; no bloquea ni altera ningún archivo de implementación.
*   ***AI Suggestion:*** `DECLINE`
*   ***Justification:*** Al ser un servicio externo sin acoplamiento en código ni configuración del repositorio, mantener ambos como ejemplos válidos en `README.md` no introduce ambigüedad de implementación.
*   ***Proposed Edit:***
    *   Location: N/A
    *   Change: Sin cambio obligatorio.
