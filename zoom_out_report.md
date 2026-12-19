# Goldfish Review Report — Stage 5 (Initial Zoom Out Review)

**Target:** `docs/designs/tendenciasia.md` (`1-458`, `FeatureRange: 1-325`, `DetailedRange: 326-458`)
**Standard:** `zoom-out-standard.md`
**GoldfishContext:** `concepts_brief.md`

## Reviewer Status

| Reviewer | Status |
| --- | --- |
| `egm-zoom-out` | `completed` |
| `egm-inventive-catalyst` | `completed` |

## Prioritized Findings (Blockers -> Major -> Nits)

### 1. Límite de seguridad ineficaz en MDX (`allowDangerousHtml: false`) y parche posterior en `verify.mjs` - Severity: Blocker
* **Reviewer Lens:** `egm-zoom-out`
* **Affected Scope:** `Technical Plan §3` (líneas 158–160), `Non-Functional Requirements` (línea 289), `Detailed Implementation Plan #5` (línea 350)
* **Discrepancy Description**: El flujo editorial emite todos los artículos como `index.mdx` (líneas 89, 92, 195, 424, 430) y depende de `allowDangerousHtml: false` para impedir la inyección de `<script>`, `<iframe>` o `<svg>` desde citas de X. En Astro, `allowDangerousHtml` pertenece a `markdown.remarkRehype` y solo bloquea HTML crudo en archivos `.md`; en `.mdx` esas etiquetas y expresiones `{...}` se analizan como nodos JSX y atraviesan el compilador. El diseño compensa esto con un escaneo ad-hoc de `<script>` sobre el HTML compilado en `scripts/verify.mjs` (líneas 205, 289, 434).
* **Rationale & Recommendation**: Aplicar el control en el compilador en lugar de parchear la salida: emitir artículos estándar como `index.md` con `markdown: { remarkRehype: { allowDangerousHtml: false } }` y reservar `index.mdx` para artículos con componentes, aplicando en `.mdx` un plugin `rehype`/validación AST que rechace elementos o expresiones no autorizados en compilación.

### 2. Contradicción entre aislamiento de borradores (`draft: true`) y verificación previa (`npm run verify`) - Severity: Blocker
* **Reviewer Lens:** `egm-inventive-catalyst`
* **Affected Scope:** `CUJ 1` (línea 58), `CUJ 4` (líneas 75–77), `Technical Plan §3, §6` (líneas 174, 200–207), `Detailed Implementation Plan #26, #28` (líneas 434, 442)
* **Discrepancy Description**: La secuencia documentada (`draft: true` -> `npm run dev` -> `npm run verify` -> `draft: false` -> `git push`) falla lógicamente porque `astro build` excluye todos los artículos con `draft: true` de `dist/articulos/` y `dist/og/`. Ejecutar `npm run verify` mientras `draft: true` nunca compila ni valida `<VegaChart />`, `dist/og/<slug>.png`, peso WebP ni enlaces del artículo nuevo. Además, CUJ 4 (líneas 75–77) indica que `draft: true` hace fallar la verificación, contradiciendo `§6` (línea 204), donde los borradores conviven en el repositorio excluidos de `dist/`.
* **Rationale & Recommendation**: Aplicar **Segmentación**: mantener `dist/` libre de `draft: true` para producción y añadir un modo local explícito (`npm run verify:draft`, bloqueado si `CI`/Cloudflare están presentes) que compile con borradores hacia un directorio aislado (`.astro-preview-dist/` en `.gitignore`) para auditar el artículo de extremo a extremo antes de pasarlo a `draft: false`. Alinear CUJ 1, CUJ 4 y `#28` con esta secuencia.

### 3. Script inline de tema (`[data-theme]`) contradice la CSP estricta y viola YAGNI - Severity: Major
* **Reviewer Lens:** `egm-zoom-out`, `egm-inventive-catalyst`
* **Affected Scope:** `Technical Plan §4, §7` (líneas 183, 190, 216), `Non-Functional Requirements` (línea 290), `Detailed Implementation Plan #8, #19, #20` (líneas 362, 406, 410)
* **Discrepancy Description**: `BaseLayout.astro` introduce un `<script>` inline `<1 KB` para evitar parpadeo del selector manual `[data-theme]`, mientras `public/_headers` impone una `Content-Security-Policy` limitada a `'self'`, Cloudflare Web Analytics y Umami Cloud. En despliegue 100% estático sin Worker que genere *nonces*, `script-src 'self'` bloqueará el script inline salvo que se debilite con `'unsafe-inline'`. Además, el conmutador manual de tema no figura en `Goals`, `CUJs` ni `concepts_brief.md`.
* **Rationale & Recommendation**: Retirar `[data-theme]`, el botón de cambio de tema y el `<script>` inline en v1, usando únicamente `@media (prefers-color-scheme: dark)` y `color-scheme: light dark` (0 KB JS, sin parpadeo, CSP estricta intacta). Si se insiste en conservar conmutador manual, calcular e inyectar en build el hash `'sha256-...'` exacto del script en `dist/_headers`.

### 4. Reinvención de `_redirects` nativo de Cloudflare mediante integración de build y flag `shortLinks` - Severity: Major
* **Reviewer Lens:** `egm-zoom-out`, `egm-inventive-catalyst`
* **Affected Scope:** `Technical Plan §1, §2, §6, §7` (líneas 106, 128, 148, 207, 213–215), `Detailed Implementation Plan #5, #12, #13, #18, #26` (líneas 350, 376–378, 382, 400–402, 434)
* **Discrepancy Description**: El diseño agrega `shortLinks` a Zod, `src/data/manual-redirects.txt`, la integración `src/integrations/generate-redirects.ts` y validación extra en `verify.mjs` para emitir `2×N` reglas estáticas por artículo en `dist/_redirects`, consumiendo linealmente el tope de 2,000 reglas estáticas de Cloudflare Workers Static Assets.
* **Rationale & Recommendation**: Usar placeholders paramétricos nativos de `_redirects` en Cloudflare manteniendo un único archivo estático `public/_redirects` con dos líneas (`O(1)`):
  * `/x/:slug /articulos/:slug/?utm_source=x&utm_medium=social 302`
  * `/tt/:slug /articulos/:slug/?utm_source=tiktok&utm_medium=social 302`
  (más eventuales `301` manuales en el mismo archivo). Esto elimina `generate-redirects.ts`, `manual-redirects.txt`, `shortLinks` en Zod y su validación dedicada.

### 5. Caché `immutable` de 1 año en `/og/*` sin hash de contenido e inconsistencia entre secciones - Severity: Major
* **Reviewer Lens:** `egm-zoom-out`, `egm-inventive-catalyst`
* **Affected Scope:** `Technical Plan §3, §7` (líneas 173–178, 216), `Detailed Implementation Plan #8, #23` (líneas 362, 420–422)
* **Discrepancy Description**: La línea 216 aplica `Cache-Control: public, max-age=31536000, immutable` solo a `/_astro/*`, mientras la línea 362 lo extiende a `/og/*`. Como `/og/<slug>.png` no tiene hash de contenido, editar un título o portada dejará la tarjeta obsoleta en caché hasta un año salvo purga manual.
* **Rationale & Recommendation**: O bien incluir un hash corto determinista en la ruta (`/og/<slug>-<hash8>.png`) para habilitar `immutable` con invalidación automática en Cloudflare y redes sociales, o bien limitar `immutable` exclusivamente a `/_astro/*` y aplicar a `/og/*` un TTL revalidable (`public, max-age=3600, stale-while-revalidate=86400`).

### 6. `scripts/verify.mjs` sobredimensionado, acoplado a compilación y ciego al peso fuente en Git - Severity: Major
* **Reviewer Lens:** `egm-zoom-out`, `egm-inventive-catalyst`
* **Affected Scope:** `Goals` (línea 30), `CUJ 4` (líneas 75–77), `Technical Plan §1, §3, §6` (líneas 100–108, 163–165, 198–207), `Non-Functional Requirements` (línea 304), `Detailed Implementation Plan #3, #26` (líneas 342, 432–434)
* **Discrepancy Description**: (a) El diagrama de `§1` coloca `verify.mjs` después de `check`/`build`, pero `§6` y `#26` hacen que `verify.mjs` invoque internamente esas herramientas; (b) reimplementa parseo de YAML/HTML/XML sin declarar librerías en `package.json` y duplica comprobaciones ya cubiertas por Zod y pruebas unitarias; (c) audita únicamente los WebP generados en `dist/_astro/`, sin limitar el peso de las imágenes fuente en `src/content/articulos/` (permitiendo subir PNGs de 5–12 MB al historial permanente de Git hacia el umbral de 500 MB que dispararía R2) ni reportar con claridad el archivo fuente erróneo exigido por CUJ 4.
* **Rationale & Recommendation**: Componer el flujo en `package.json` (`"verify": "npm run check && npm test && npm run build && node scripts/audit-dist.mjs dist"`). Enfocar `scripts/audit-dist.mjs` en lo que Zod/Vitest no cubren: validar tope de peso en imágenes fuente dentro de `src/content/articulos/` (p. ej. advertencia `>500 KB`, bloqueo `>1.5 MB`) y en WebP generados (`<500 KB`), comprobar ausencia de `draft: true` en `dist/articulos/` y `dist/og/`, y verificar existencia y peso `<500 KB` de las tarjetas OG.

### 7. Violación YAGNI: `Pagefind` y `/buscar.astro` obligatorios en v1 sin respaldo en Goals ni CUJs - Severity: Major
* **Reviewer Lens:** `egm-zoom-out`, `egm-inventive-catalyst`
* **Affected Scope:** `Technical Plan §1, §4, §6` (líneas 83, 107, 190, 203), `Detailed Implementation Plan #3, #22, #26` (líneas 342, 416–418, 434), `Verification Plan` (líneas 446, 450)
* **Discrepancy Description**: Ningún `Goal` ni `CUJ` requiere búsqueda en el sitio en v1 (`concepts_brief.md` línea 62 la marcaba como opcional), pero el diseño añade un tercer binario nativo (`pagefind`), un paso post-build obligatorio y archivos de índice en `dist/` para un sitio que arranca con 1 artículo y tráfico directo desde X/TikTok.
* **Rationale & Recommendation**: Retirar `pagefind` y `/buscar.astro` de v1 y moverlos a `Future Improvements` (se puede activar más adelante sobre `dist/` sin cambios en el contenido cuando existan >25–30 artículos; o, si se desea búsqueda ligera en v1, sustituirlo por un único archivo estático `search-index.json` sin binarios adicionales).

### 8. Problemas técnicos de `Vega-Lite` en build (headless `width: 'container'`, contraste en modo oscuro y momento de adopción) - Severity: Major
* **Reviewer Lens:** `egm-zoom-out`, `egm-inventive-catalyst`
* **Affected Scope:** `Technical Plan §3, §4` (líneas 167–171, 183), `Detailed Implementation Plan #3, #15, #19, #27` (líneas 342, 388–390, 406, 438)
* **Discrepancy Description**: (a) La línea 170 cita `width: 'container'`, opción que requiere DOM en navegador y no funciona en compilación headless con `view.toSVG()` en Node (contradiciendo `width: 560` de la línea 390); (b) `src/lib/vega.ts` usa `fondo transparente` (línea 390), pero Vega emite ejes, etiquetas y rejillas oscuras (`#000`, `#888`) por defecto, volviendo ilegibles los gráficos sobre modo oscuro en WebViews de X/TikTok; (c) en Node sin `canvas`, Vega estima anchos de texto heurísticamente, con riesgo de recortes en español a `375px`; (d) además, `egm-zoom-out` señala que cargar todo el árbol `vega` + `vega-lite` desde el día 1 (cuando ni el artículo semilla lo usa) aumenta la superficie de dependencias frente a la meta de mantenimiento mínimo.
* **Rationale & Recommendation**: Corregir `Technical Plan` eliminando `width: 'container'` (usar solo ancho numérico + `viewBox`) y definir explícitamente la estrategia de contraste en modo claro/oscuro (contenedor con superficie clara de contraste fijo o variables CSS semánticas en ejes/etiquetas verificadas en `tests/vega.test.ts`, probando etiquetas largas en español a `375px`). Evaluar además si `vega`/`vega-lite` entra en v1 o se añade en el primer artículo que solicite un gráfico.

### 9. Pérdida de control de altitud (Anti-Weeds) y choque de locale en `FeatureRange` (`Technical Plan`) - Severity: Major
* **Reviewer Lens:** `egm-zoom-out`
* **Affected Scope:** `Technical Plan` (líneas 125–220) vs. `Detailed Implementation Plan` (líneas 326–443)
* **Discrepancy Description**: `Technical Plan` desciende a detalles de implementación duplicados luego en `Detailed Implementation Plan` (firmas `defineCollection`/`glob`, secuencia interna `vegaLite.compile` -> `vega.parse` -> `view.toSVG()`, nombres literales de CSS/selectores, archivos `dist/sitemap-0.xml`, claves literales de `wrangler.jsonc`). Adicionalmente, la línea 189 especifica `Intl.DateTimeFormat('es-MX', ...)` o `'es-ES'`, mientras la línea 386 fija `'es-ES'`.
* **Rationale & Recommendation**: Elevar `Technical Plan` a responsabilidades de componentes, interfaces y flujos de datos, dejando firmas, claves literales y nombres de archivo internos en `Detailed Implementation Plan`. Fijar un único locale consistente (`es-MX` o `es-ES`).

### 10. Doble fuente de verdad (`slug`/fecha en carpeta vs. frontmatter) y elementos YAGNI menores - Severity: Nit
* **Reviewer Lens:** `egm-zoom-out`
* **Affected Scope:** `Technical Plan §2, §3` (líneas 126, 135, 138–139, 160), `Detailed Implementation Plan #13, #14, #21` (líneas 382, 386, 412, 414)
* **Discrepancy Description**: (a) El `slug` y la fecha aparecen en el nombre de carpeta (`YYYY-MM-DD-<slug-ascii>/`) y en el frontmatter sin regla de consistencia; (b) `schemaVersion: literal(1)`, `Callout.astro` y `estimateReadingTimeMinutes(body)` se incluyen sin requerimiento en `Goals`, `CUJs` ni `concepts_brief.md`.
* **Rationale & Recommendation**: Fijar una única fuente de verdad para `slug` (o validar igualdad entre carpeta y frontmatter) y evaluar retirar `schemaVersion`, `Callout.astro` (usar blockquotes estándar) y `estimateReadingTimeMinutes` de v1.

### 11. Duplicación manual del contrato de esquema para la skill de Gemini - Severity: Nit
* **Reviewer Lens:** `egm-inventive-catalyst`
* **Affected Scope:** `Technical Plan §5` (línea 194), `Detailed Implementation Plan #25` (líneas 428–430)
* **Discrepancy Description**: Mantener `.gemini/skills/tendenciasia-redactor/references/content_contract.md` como copia manual sincronizada con `src/content.config.ts` provoca deriva silenciosa cuando cambie el esquema.
* **Rationale & Recommendation**: Eliminar la copia manual del esquema y hacer que `SKILL.md` instruya al agente a leer directamente `src/content.config.ts` y `src/data/site.ts` como fuente única de verdad.

### 12. Doble analítica cliente, binarios nativos de `@resvg/resvg-js` y redirección extra en X - Severity: Nit
* **Reviewer Lens:** `egm-zoom-out`, `egm-inventive-catalyst`
* **Affected Scope:** `CUJ 2` (líneas 63–64), `Technical Plan §3, §7` (líneas 177, 214, 217–219), `Non-Functional Requirements` (líneas 290, 309)
* **Discrepancy Description**: (a) Cargar Cloudflare Web Analytics + Umami Cloud duplica peticiones externas y reglas CSP en WebViews con caché fría; (b) `package-lock.json` generado en un SO distinto puede omitir `optionalDependencies` de `@resvg/resvg-js` para Linux x64 en Cloudflare; (c) en X, compartir `/x/<slug>` añade un salto extra tras `t.co` (`t.co` -> `302 /x/<slug>` -> `/articulos/<slug>/`).
* **Rationale & Recommendation**: Evaluar usar solo Umami Cloud Free en v1 (o justificar mantener el beacon de Cloudflare); considerar `@resvg/resvg-wasm` o probar `npm ci` en Linux x64; usar en X la URL directa con `?utm_source=x&utm_medium=social` y reservar `/tt/<slug>` para TikTok.
