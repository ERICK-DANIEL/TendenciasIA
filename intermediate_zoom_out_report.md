# Goldfish Review Report — Stage 8 (Intermediate Zoom Out Review)

**Target:** `docs/designs/tendenciasia.md` (`1-458`, `FeatureRange: 1-325`, `DetailedRange: 326-458`)
**Standard:** `zoom-out-standard.md`
**GoldfishContext:** `concepts_brief.md`, `zoom_out_report.md`, `comprehension_report.md`, `critic_report.md`

## Reviewer Status

| Reviewer | Status |
| --- | --- |
| `egm-zoom-out` | `completed` |

## Estado frente a la Etapa 5

`docs/designs/tendenciasia.md` no ha recibido ediciones desde la Etapa 5: los 2 Blockers, 7 Majors y 3 Nits de `zoom_out_report.md` permanecen abiertos, junto con los Blockers y Majors añadidos en las Etapas 6 y 7. Esta auditoría identifica además dónde varias mitigaciones propuestas en etapas previas añaden complejidad innecesaria que conviene sustituir por simplificaciones estructurales.

## Prioritized Findings (Blockers -> Major -> Nits)

### 1. Seguridad MDX sin resolver y sobreingeniería de las mitigaciones propuestas - Severity: Blocker
* **Reviewer Lens:** `egm-zoom-out`
* **Affected Scope:** `Technical Plan §1, §2, §3, §6` (líneas 89, 92, 146, 158–160, 205), `Non-Functional Requirements` (línea 289), `Detailed Implementation Plan #3, #5, #24, #25, #26` (líneas 342, 350, 424, 430, 434). *Ref: Etapa 5 #1, Etapa 7 `[design-1-1]`.*
* **Discrepancy Description**: El documento sigue usando `index.mdx` con `allowDangerousHtml: false` (ineficaz para JSX/expresiones JS en `.mdx`) y `url()` sin restricción de protocolo en `sources[]`. Las mitigaciones sugeridas en etapas anteriores (mantener `.md`/`.mdx` dual, construir un validador AST personalizado de MDX y ampliar `verify.mjs` con escáner HTML post-build) parchean una dependencia innecesaria en v1.
* **Rationale & Recommendation**: Retirar `@astrojs/mdx` y `<Callout />` de v1 (usar citas Markdown `>`). Emitir todos los artículos como Markdown puro (`index.md`) con `markdown: { remarkRehype: { allowDangerousHtml: false } }`, procesar gráficos bajo demanda mediante bloques vallados ```` ```vega-lite ```` con JSON estricto (`JSON.parse`) en un plugin `remark` mínimo, y restringir `sources[].url` a `http:`/`https:` directamente en Zod. Esto elimina la superficie JSX/JS de raíz sin bloquear incorporar `@astrojs/mdx` en v2 si los tutoriales lo necesitan.

### 2. Contradicción `draft: true` / `npm run verify` y sobreingeniería de un segundo modo `verify:draft` - Severity: Blocker
* **Reviewer Lens:** `egm-zoom-out`
* **Affected Scope:** `CUJ 1` (línea 58), `CUJ 4` (líneas 73–77), `Technical Plan §1, §3, §6` (líneas 96–97, 174, 200–207), `Detailed Implementation Plan #26, #28` (líneas 434, 442), `Verification Plan` (línea 451). *Ref: Etapa 5 #2, Etapa 6 #1, Etapa 7 `[design-1-8]`.*
* **Discrepancy Description**: Sigue sin resolverse la contradicción entre `CUJ 4` y `§6` ni el orden de ejecución de `npm run verify`. Por otro lado, crear un segundo modo de compilación (`npm run verify:draft`) con directorio paralelo (`.astro-preview-dist/`) y bandera condicional protegida por variables `CI` añade ramas de código y riesgo de fuga en un flujo local de un solo autor.
* **Rationale & Recommendation**: Mantener una única invariante de build (`astro build` excluye siempre `draft: true` de `dist/`). Corregir el flujo local en `CUJ 1`, `§1` y `#28` a: redactar con `draft: true` -> revisar en `npm run dev` -> cambiar localmente a `draft: false` -> ejecutar `npm run verify` sobre el `dist/` real -> `git push origin main`. Alinear `CUJ 4` para distinguir errores de validación (detienen el build) frente a borradores válidos con `draft: true` (excluidos de `dist/`; `verify` falla solo si alguno se filtra).

### 3. Colisión del campo reservado `slug` en Astro 5 (`glob()`), falta de `## Risks & Mitigations` y formato de `Alternatives Considered` - Severity: Blocker
* **Reviewer Lens:** `egm-zoom-out`
* **Affected Scope:** `Technical Plan §2` (líneas 126–153), `Alternatives Considered` (líneas 222–283), `Non-Functional Requirements` (líneas 286–310), `Detailed Implementation Plan #13` (línea 382). *Ref: Etapa 5 #10, Etapa 6 #3, Etapa 7 `[design-1-2]`, `[structural-1-1]`, `[design-1-3]`.*
* **Discrepancy Description**: `baseContentSchema` sigue declarando `slug` con `glob()` (`ContentSchemaContainsSlugError`) duplicando el slug de la carpeta `YYYY-MM-DD-<slug-ascii>/`, y permanecen abiertos la ausencia de `## Risks & Mitigations` y el prefijo `"Rejected by author:"` en 9 de 10 alternativas.
* **Rationale & Recommendation**: Eliminar `slug` del frontmatter Zod y derivarlo exclusivamente del nombre de carpeta mediante `generateId` en `glob()`, validando el patrón ASCII kebab-case y unicidad al cargar la colección (sin campo renombrado ni lógica extra en `verify`). Añadir `## Risks & Mitigations` en formato conciso sin duplicar NFRs y unificar las razones de rechazo en español centradas en compromisos técnicos o de alcance.

### 4. Parches de CSP para `Pagefind` y `[data-theme]` en lugar de retirar ambos elementos YAGNI de v1 - Severity: Major
* **Reviewer Lens:** `egm-zoom-out`
* **Affected Scope:** `Technical Plan §1, §4, §6, §7` (líneas 83, 107, 183, 190, 203, 216), `Non-Functional Requirements` (línea 290), `Detailed Implementation Plan #3, #8, #19, #20, #22, #26` (líneas 342, 362, 406, 410, 416–418, 434), `Verification Plan` (líneas 446, 450). *Ref: Etapa 5 #3 y #7, Etapa 6 #4, Etapa 7 `[design-1-5]`.*
* **Discrepancy Description**: Relajar la CSP con `'wasm-unsafe-eval'`/`worker-src` para Pagefind y calcular hashes `'sha256-...'` en build para un script inline de `[data-theme]` introduce parches para dos funciones no exigidas por ningún `Goal` ni `CUJ`.
* **Rationale & Recommendation**: Retirar `pagefind` (`/buscar.astro`) y el selector manual `[data-theme]` (junto con su `<script>` inline) de v1; mover búsqueda a `Future Improvements` (>25–30 artículos) y usar únicamente CSS nativo (`color-scheme: light dark` + `@media (prefers-color-scheme: dark)`). Así `public/_headers` conserva una CSP estricta y estática con directivas explícitas para analítica.

### 5. Reemplazo total de `generate-redirects.ts`, `manual-redirects.txt` y `shortLinks` por `public/_redirects` paramétrico - Severity: Major
* **Reviewer Lens:** `egm-zoom-out`
* **Affected Scope:** `Technical Plan §1, §2, §6, §7` (líneas 106, 128, 148, 207, 213–215), `Detailed Implementation Plan #5, #12, #13, #18, #26` (líneas 350, 376–378, 382, 400–402, 434). *Ref: Etapa 5 #4, Etapa 6 #10, Etapa 7 `[design-1-6]`, `[structural-1-2]`.*
* **Discrepancy Description**: Añadir controles de cuota y ordenamiento sobre un generador de `2×N` reglas estáticas mantiene complejidad innecesaria frente a los placeholders nativos de `_redirects` en Cloudflare.
* **Rationale & Recommendation**: Eliminar `generate-redirects.ts`, `manual-redirects.txt` y `shortLinks` en Zod; usar un único `public/_redirects` estático con reglas `301` manuales arriba y las reglas paramétricas debajo (`/tt /?utm_source=tiktok&utm_medium=social 302`, `/tt/:slug /articulos/:slug/?utm_source=tiktok&utm_medium=social 302` y opcionalmente `/x/:slug`).

### 6. Reducción de `scripts/verify.mjs` a un auditor compacto separado de la orquestación - Severity: Major
* **Reviewer Lens:** `egm-zoom-out`
* **Affected Scope:** `Technical Plan §1, §3, §6` (líneas 100–108, 165, 198–207), `Detailed Implementation Plan #3, #26` (líneas 342, 432–434). *Ref: Etapa 5 #6, Etapa 6 #4, Etapa 7 `[design-1-1]`, `[design-1-9]`.*
* **Discrepancy Description**: Seguir añadiendo comprobaciones redundantes a `scripts/verify.mjs` lo convierte en un auditor sobredimensionado que mezcla invocación de build con parseo artesanal de YAML/HTML/XML sin declarar dependencias.
* **Rationale & Recommendation**: Componer en `package.json`: `"verify": "npm run check && npm test && npm run build && node scripts/audit-dist.mjs"`. Mantener `scripts/audit-dist.mjs` compacto (<80 líneas con módulos estándar de Node) verificando solo: (1) límite de peso en imágenes fuente dentro de `src/content/articulos/`, (2) WebP en `dist/_astro/` (`<500 KB`, aviso `>250 KB`), (3) ausencia de `draft: true` en `dist/articulos/` y `dist/og/`, (4) existencia, dimensiones `1200×630` (IHDR) y peso `<500 KB` de `dist/og/<slug>.png`, (5) existencia de `404.html`, `robots.txt`, `rss.xml`, `sitemap-index.xml`, y (6) `<10,000` archivos en `dist/` y `<50 KB` JS comprimido.

### 7. Caché de `/og/*` sin hash ni caché incremental prematura en v1 - Severity: Major
* **Reviewer Lens:** `egm-zoom-out`
* **Affected Scope:** `Technical Plan §3, §7` (líneas 173–178, 216), `Non-Functional Requirements` (líneas 295, 303), `Detailed Implementation Plan #8, #17, #23` (líneas 362, 396–398, 420–422). *Ref: Etapa 5 #5, Etapa 6 #5, Etapa 7 `[design-1-7]`.*
* **Discrepancy Description**: Persiste la contradicción de `immutable` sobre `/og/*` (L216 vs. L362), falta precisar la resolución física de `heroImage` en `/og/[slug].png.ts`, y añadir hashes en nombres OG o caché incremental de builds en v1 es optimización prematura.
* **Rationale & Recommendation**: Dejar `immutable` únicamente en `/_astro/*` y aplicar `Cache-Control: public, max-age=3600, stale-while-revalidate=86400` a `/og/*`. Resolver la imagen fuente desde `src/content/articulos/<carpeta>/` en `og/[slug].png.ts` y dejar la caché incremental de OG/Sharp únicamente como mejora futura (>5 min de build o >200 artículos).

### 8. Defectos técnicos en `Vega-Lite` headless y contraste en modo oscuro - Severity: Major
* **Reviewer Lens:** `egm-zoom-out`
* **Affected Scope:** `Technical Plan §3, §4` (líneas 167–171, 183), `Detailed Implementation Plan #15` (líneas 388–390). *Ref: Etapa 5 #8, Etapa 7 `[design-1-4]`.*
* **Discrepancy Description**: Persisten `width: 'container'` (inválido en `view.toSVG()` headless), `fondo transparente` sobre modo oscuro (ejes `#000`/`#888` ilegibles) y filtrado parcial de `data.url` solo en raíz.
* **Rationale & Recommendation**: Fijar ancho numérico (`560`) con `viewBox` escalable, inyectar `vega.loader` bloqueado para impedir cualquier lectura externa/de disco y aplicar una superficie clara fija al contenedor `<figure>` del gráfico en `prose.css` (evitando mantener dos temas de Vega).

### 9. Control de altitud (Anti-Weeds), duplicación con NFRs y coherencia estructural - Severity: Major
* **Reviewer Lens:** `egm-zoom-out`
* **Affected Scope:** `Technical Plan` (líneas 79–221), `Non-Functional Requirements` (líneas 286–310), `Additional Resources` / `Future Improvements` (líneas 313–322), `Detailed Implementation Plan` (líneas 326–443). *Ref: Etapa 5 #9, Etapa 6 #6/#9, Etapa 7 `[structural-1-2]`, `[structural-1-3]`, `[style-1-1]`.*
* **Discrepancy Description**: `Technical Plan` duplica detalles de código de `Detailed Implementation Plan` y repite controles en `Non-Functional Requirements`; persisten el choque `es-MX`/`es-ES`, `sitemap.xml`/`sitemap-index.xml`, `Additional Resources`/`Future Improvements` como `H3` y la falta de mecanismo de `X-Robots-Tag: noindex` (`https://*.workers.dev/*` + `workers_dev: false`).
* **Rationale & Recommendation**: Podar código/firmas de `Technical Plan` dejándolos solo en `Detailed Implementation Plan`, consolidar una sola tabla de rutas y límites sin duplicarlos en NFRs, unificar locale y `sitemap-index.xml`, añadir `https://*.workers.dev/*` + `workers_dev: false`, y promover `Additional Resources` y `Future Improvements` a `H2`.

### 10. Duplicación en `references/content_contract.md`, `estimateReadingTimeMinutes` y `wrangler` - Severity: Nit
* **Reviewer Lens:** `egm-zoom-out`
* **Affected Scope:** `Technical Plan §5` (línea 194), `Detailed Implementation Plan #3, #14, #25, #28` (líneas 342, 386, 428–430, 442). *Ref: Etapa 5 #10–11, Etapa 6 #7.*
* **Discrepancy Description**: `references/content_contract.md` duplica `src/content.config.ts`, `estimateReadingTimeMinutes` no responde a ningún `Goal`/`CUJ`, y `wrangler rollback` se invoca sin documentar `npx wrangler`.
* **Rationale & Recommendation**: Eliminar `references/content_contract.md` (que `SKILL.md` lea directo `src/content.config.ts` y `src/data/site.ts`), retirar `estimateReadingTimeMinutes` y documentar `npx wrangler rollback` (o panel Cloudflare) sin añadir `wrangler` a `package.json`.

### 11. Doble analítica cliente, binarios nativos de `@resvg/resvg-js` y salto extra `/x/<slug>` en X - Severity: Nit
* **Reviewer Lens:** `egm-zoom-out`
* **Affected Scope:** `CUJ 2` (línea 63), `Technical Plan §3, §7` (líneas 177, 214, 217–219), `Non-Functional Requirements` (líneas 290, 309). *Ref: Etapa 5 #12, Etapa 7 `[design-1-5]`, `[structural-1-2]`.*
* **Discrepancy Description**: Dos scripts de analítica duplican peticiones y CSP; `@resvg/resvg-js` acarrea riesgo de binarios nativos en `package-lock.json` entre entornos; `/x/<slug>` añade un salto `302` innecesario tras `t.co`.
* **Rationale & Recommendation**: Evaluar quedarse solo con Umami Cloud Free en v1, considerar `@resvg/resvg-wasm` para evitar binarios nativos específicos de SO, y usar en X el enlace directo con `?utm_source=x&utm_medium=social`, reservando `/tt` y `/tt/:slug` para TikTok.
