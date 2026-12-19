# Goldfish Review Report — Stage 7 (Critic Review)

**Target:** `docs/designs/tendenciasia.md` (`FeatureRange: 1-325`)
**Standards:** `egm-design -> feature-spec-standard.md`, `egm-structural -> feature-spec-standard.md`, `egm-style -> Technical Copy Editor`
**GoldfishContext:** `concepts_brief.md`

## Reviewer Status

| Reviewer | Status |
| --- | --- |
| `egm-design` | `completed` |
| `egm-structural` | `completed` |
| `egm-style` | `completed` |

## Prioritized Findings (Blockers -> Major -> Nits)

### `[design-1-1]` Seguridad ineficaz en MDX (`allowDangerousHtml: false`) y protocolos no restringidos en `sources[].url` - Severity: Blocker
* **Reviewer Lens:** `egm-design`
* **Affected Scope:** `Technical Plan §2, §3, §6` (líneas 146, 158–160, 205), `Non-Functional Requirements` (línea 289)
* **Discrepancy Description**: `allowDangerousHtml: false` (opción de `remark-rehype`) solo bloquea HTML crudo en Markdown (`.md`), no en `.mdx`, donde `<script>`, `<iframe>`, `<svg>`, `on*`, `import`/`export` y expresiones `{...}` se compilan como JSX/JS (incluso ejecutando código en Node durante el build). Además, `url: url()` en Zod acepta esquemas `javascript:` y `data:` en `sources[]`, y `verify.mjs` solo revisa `<script>` en HTML final sin detectar `<iframe>`, `<object>`, `on*` ni enlaces `javascript:`.
* **Rationale & Recommendation**: Restringir `sources[].url` exclusivamente a `http://`/`https://` en Zod. Usar Markdown puro (`.md` con `remarkRehype.allowDangerousHtml: false`) para artículos normales y validar por AST/plugin remark-rehype los archivos `.mdx` (rechazando `import`/`export` no autorizados, expresiones JS arbitrarias y etiquetas JSX fuera del conjunto cerrado permitido), extendiendo la auditoría de `dist/` a `<iframe>`, `<object>`, `<embed>`, atributos `on*` y enlaces `javascript:`.

### `[design-1-2]` Campo reservado `slug` en el esquema Zod de Astro 5 (`glob()` loader) y falta de unicidad - Severity: Blocker
* **Reviewer Lens:** `egm-design`
* **Affected Scope:** `Technical Plan §2` (líneas 126–153)
* **Discrepancy Description**: Declarar `slug` explícitamente dentro de `baseContentSchema` junto al loader `glob()` de Astro 5+ dispara `ContentSchemaContainsSlugError` o desalinea `entry.id` frente a `entry.data.slug`. Tampoco se valida unicidad de slug entre carpetas con fechas distintas ni correspondencia entre `YYYY-MM-DD-<slug-ascii>` y el slug usado en la ruta.
* **Rationale & Recommendation**: Derivar y validar el slug canónico mediante `generateId` en el loader `glob()` (sin declarar el campo reservado `slug` en Zod, o usando un campo no reservado si se requiere en frontmatter) y añadir comprobación bloqueante de unicidad de slugs en la colección.

### `[structural-1-1]` Ausencia de sección obligatoria `## Risks & Mitigations` - Severity: Blocker
* **Reviewer Lens:** `egm-structural`
* **Affected Scope:** Estructura global de `FeatureRange` (líneas 1–325; especialmente líneas 286–310)
* **Discrepancy Description**: `feature-spec-standard.md` exige una sección explícita de riesgos, límites, modos de fallo y mitigaciones. `## Non-Functional Requirements` cubre solo parte de los límites de Cloudflare y omite pérdida de atribución UTM/Referer en WebViews y al abrir navegador externo, límites de Umami Cloud Free, fallos de binarios nativos (`@resvg/resvg-js`/`sharp`), errores de especificaciones Vega-Lite generadas por LLM y fricción de correcciones urgentes desde móvil.
* **Rationale & Recommendation**: Añadir una sección H2 `## Risks & Mitigations` (o `## Riesgos y mitigaciones`) con tabla estructurada de riesgo, impacto y mitigación concreta.

### `[design-1-3]` Incumplimiento de *The Alternatives Rule* en 9 de 10 alternativas - Severity: Blocker
* **Reviewer Lens:** `egm-design`, `egm-structural`, `egm-style`
* **Affected Scope:** `## Alternatives Considered` — `Alternative A` a `J` (líneas 222–283)
* **Discrepancy Description**: Nueve alternativas (A–E y G–J) comienzan `Reason for Rejection` con `"Rejected by author:"` en inglés sin enlace a discusión/issue/PR, rompiendo simetría con la Alternativa F (en español directo). Además, las Alternativas B e I formulan justificaciones circulares o de preferencia general en lugar de concretar el compromiso técnico o de alcance que motivó el descarte.
* **Rationale & Recommendation**: Eliminar el prefijo `"Rejected by author:"` (o unificar el formato en español sin atribución no enlazada a mantenedor/persona) y reescribir las razones (especialmente Alternativas B, H, I y J) centrándolas en el compromiso técnico, operativo o de alcance concreto.

### `[design-1-4]` `width: 'container'` en Vega-Lite falla en Node headless y bloqueo incompleto de peticiones externas - Severity: Major
* **Reviewer Lens:** `egm-design`, `egm-style`
* **Affected Scope:** `Technical Plan §3` (líneas 167–171)
* **Discrepancy Description**: `width: 'container'` requiere DOM/ResizeObserver y no funciona con `view.toSVG()` en Node (retrocede a 200 px); prohibir solo `spec.data.url` en raíz deja abiertas cargas remotas o de disco en `datasets`, `lookup.from.data.url` y subespecificaciones; y sin `canvas` nativo, Vega estima anchos de texto heurísticamente con riesgo de recorte en español.
* **Rationale & Recommendation**: Eliminar `width: 'container'` y fijar ancho numérico explícito (`560`) con `viewBox` escalable; inyectar un `vega.loader` personalizado que bloquee cualquier lectura remota o de disco; fijar `renderer: 'none'` y márgenes de seguridad para etiquetas en español.

### `[design-1-5]` Conflicto de `Content-Security-Policy` con Pagefind (WASM/Worker), script inline de tema y analítica - Severity: Major
* **Reviewer Lens:** `egm-design`
* **Affected Scope:** `Technical Plan §4, §7` (líneas 183, 190, 216, 218–219), `Non-Functional Requirements` (línea 290)
* **Discrepancy Description**: Una CSP limitada a `'self'` y dominios de analítica bloquea el binario WASM/Web Worker de Pagefind en `/buscar` (requiere `'wasm-unsafe-eval'` y `worker-src` o `noWorker: true`), bloquea el script inline de `[data-theme]` en `<head>` sin hash SHA-256 ni `'unsafe-inline'`, y no declara directivas `script-src`/`connect-src` exactas para `static.cloudflareinsights.com`, `cloudflareinsights.com` y `cloud.umami.is`.
* **Rationale & Recommendation**: Documentar directivas explícitas de CSP (`script-src`, `connect-src`, `style-src`), resolver el script de tema (eliminar `[data-theme]` usando solo `prefers-color-scheme`, o inyectar hash SHA-256 en build) y definir la política para búsqueda (o diferir Pagefind).

### `[design-1-6]` Límites duros omitidos: cuota/orden de `_redirects`, techo de Umami Cloud Free y concurrencia de builds - Severity: Major
* **Reviewer Lens:** `egm-design`
* **Affected Scope:** `Technical Plan §6, §7` (líneas 207, 213–215, 219), `Non-Functional Requirements` (líneas 296–305)
* **Discrepancy Description**: La tabla de cuotas omite: (a) límite de `_redirects` en Cloudflare Workers Static Assets (2,000 reglas estáticas / 100 dinámicas, con descarte silencioso si una regla dinámica precede a estáticas); (b) plan Hobby gratuito de Umami Cloud (100,000 eventos/mes, 1 sitio, 6 meses de retención — pausa recolección en picos virales); (c) 1 build concurrente en Cloudflare Workers Builds.
* **Rationale & Recommendation**: Añadir estos límites a la tabla NFR, documentar la degradación aceptada de Umami en picos >100k eventos/mes y garantizar orden estático-antes-de-dinámico (o reemplazar `2×N` reglas por 2 reglas paramétricas `/x/:slug` y `/tt/:slug` en `public/_redirects`).

### `[design-1-7]` Resolución de archivo físico de `heroImage` en `/og/[slug].png.ts` y coste O(N) en build - Severity: Major
* **Reviewer Lens:** `egm-design`
* **Affected Scope:** `Technical Plan §3` (líneas 173–178), `Non-Functional Requirements` (línea 303)
* **Discrepancy Description**: En `astro build`, `heroImage: image()` devuelve `ImageMetadata.src` como URL `/_astro/...`, no una ruta de archivo local legible por `sharp()` en `src/pages/og/[slug].png.ts`. Además, regenerar todas las tarjetas Satori+Resvg, WebP y Vega-Lite en cada despliegue crece O(N) hacia el timeout de 20 minutos sin umbral ni estrategia de caché.
* **Rationale & Recommendation**: Especificar la resolución portable del archivo físico original dentro de `src/content/articulos/<carpeta>/` y fijar un umbral operativo (ej. build >5 min o >200 artículos) para activar caché incremental de OG/Sharp.

### `[design-1-8]` Contradicción de `draft: true` en `CUJ 4` vs. `§6` y mecanismo faltante de `noindex` en vistas previas - Severity: Major
* **Reviewer Lens:** `egm-design`, `egm-structural`
* **Affected Scope:** `Goals` (línea 30), `CUJ 1` (línea 58), `CUJ 4` (líneas 73–77), `Technical Plan §1, §3, §6, §7` (líneas 96–97, 174, 204, 212), `Non-Functional Requirements` (línea 307)
* **Discrepancy Description**: (a) `CUJ 4` agrupa `draft: true` como causa de fallo en verificación mientras `§6` los permite en el repo siempre que queden excluidos de `dist/`; además ejecutar `npm run verify` antes de cambiar a `draft: false` omite validar el artículo nuevo; (b) no se especifica cómo se aplica `X-Robots-Tag: noindex` solo a vistas previas (`https://*.workers.dev/*` en `_headers` y `workers_dev: false` en `wrangler.jsonc`).
* **Rationale & Recommendation**: Unificar la semántica de `draft: true` (exclusión en producción + validación en directorio de vista previa local o tras `draft: false`; fallo solo si un borrador se filtra en `dist/`) y especificar la regla de host `https://*.workers.dev/*` + `workers_dev: false`.

### `[structural-1-2]` Topología de URLs incompleta, interacción `302`/SEO y discrepancia `sitemap.xml` vs `sitemap-index.xml` - Severity: Major
* **Reviewer Lens:** `egm-structural`, `egm-design`
* **Affected Scope:** `Goals` (línea 33), `CUJ 1, 2, 4` (líneas 59, 63–65, 77), `Technical Plan §2, §3, §4, §6, §7` (líneas 123–128, 173, 188, 190, 204, 207, 211, 213–215)
* **Discrepancy Description**: `§2` solo lista `/articulos/<slug>/` y `/tutoriales/<slug>/`, omitiendo `/`, `/categorias/<categoria>/` (necesaria por línea 188), `/acerca`, `/privacidad`, `/buscar`, `/og/<slug>.png`, `404.html`, `/x/<slug>` y `/tt/<slug>`. `Goals`/CUJs nombran `sitemap.xml` frente a `sitemap-index.xml`/`sitemap-0.xml` en `§6`. Además, no se documenta que `/x/` y `/tt/` deben permitirse en `robots.txt` (para `Twitterbot`), excluirse del sitemap y consolidarse mediante `<link rel="canonical">` limpio sin UTM, ni el salto extra tras `t.co` en X.
* **Rationale & Recommendation**: Consolidar una tabla completa de topología de rutas v1 en `§2`, unificar el nombre `sitemap-index.xml` y documentar la interacción de `/x/` y `/tt/` con `robots.txt`, `canonical` y latencia en X.

### `[structural-1-3]` Jerarquía de encabezados rota (`H3` bajo NFRs), mezcla de idiomas y decisiones abiertas residuales - Severity: Major
* **Reviewer Lens:** `egm-structural`, `egm-style`
* **Affected Scope:** Líneas 3–5, 45–51, 178, 189, 220, 311–323 (`### Additional Resources`, `### Future Improvements`)
* **Discrepancy Description**: `### Additional Resources` (L313) y `### Future Improvements` (L317) están en nivel `H3` bajo `## Non-Functional Requirements`. El documento mezcla encabezados/etiquetas en inglés y español de forma asimétrica. Además, pese a declarar cerradas las preguntas abiertas (L47), siguen abiertas `es-MX` vs. `es-ES` (L189 vs. L178 `og:locale="es_ES"`) y `UptimeRobot o Better Stack` (L220).
* **Rationale & Recommendation**: Promover `Additional Resources` y `Future Improvements` a `H2`, homogeneizar la convención de idioma en encabezados/etiquetas y fijar un único locale de fechas y un monitor concreto (o marcarlo explícitamente como elección operativa libre).

### `[style-1-1]` Calcos técnicos erróneos, afirmaciones no calibradas, contradicción 500 KB y jerga interna - Severity: Major
* **Reviewer Lens:** `egm-style`, `egm-structural`
* **Affected Scope:** `Overview` (L13), `The Problem` (L21), `Goals` (L31), `CUJ 3–4` (L71, L75), `Technical Plan §3, §6` (L160, L165, L206), `Alternatives` (L228, L258), `Non-Functional Requirements` (L288–310), `Additional Resources` (L315), `Future Improvements` (L322)
* **Discrepancy Description**:
  1. Calcos que alteran el sentido: `"Descarga de medios a R2"` (L322, invierte *offloading* -> usar `"Migración de medios a R2"`) y `"superficie de seguridad"` (L228 -> usar `"superficie de ataque"`).
  2. Imprecisión sobre 500 KB y 20,000 archivos: L75 sugiere validar el archivo fuente mientras L165/L206 validan el WebP en `dist/_astro/`; L165 omite el aviso en `>250 KB` en L206 y atribuye al tope de 500 KB el control de 20,000 archivos (que corresponde a `widths={[640, 1200]}`).
  3. Afirmaciones no calibradas o subjetivas: `"flujo editorial 100% local"` (el build/despliegue corre en Cloudflare), `"bloquean una futura monetización"` (es riesgo, no bloqueo determinista), `"rápida"` sin métrica de latencia (L31), `"de inmediato"`/`"sin fricción"`/`"tarjetas visuales claras"` en CUJ 3 (L71), `"Los únicos ... (por ejemplo, ...)"` (L160), `"Restauración en segundos"` (L308) y `"Permissions-Policy restrictiva"` sin directivas (L290).
  4. Redundancia extensa entre `Technical Plan` y `Non-Functional Requirements` (L288–310) y jerga interna `"los 7 revisores Goldfish"` en `Additional Resources` (L315).
* **Rationale & Recommendation**: Aplicar las reescrituras calibradas en cada línea afectada, cerrar la lista exacta de componentes MDX permitidos en L160, compactar NFRs eliminando repetición literal de §3–§7 y reemplazar `"los 7 revisores Goldfish"` por `"Síntesis inicial de requisitos, decisiones arquitectónicas y análisis de alternativas"`.

### `[design-1-9]` Falta tope para imágenes fuente en Git, verificación de páginas base y prerrequisito DNS proxied para `www` - Severity: Nit
* **Reviewer Lens:** `egm-design`
* **Affected Scope:** `Goals` (L30, L33), `CUJ 4` (L75), `Technical Plan §3, §6, §7` (L165, L206, L211–212), `Non-Functional Requirements` (L291, L304)
* **Discrepancy Description**: Validar únicamente WebP en `dist/_astro/` permite commitear PNGs de 5–15 MB en `src/content/articulos/` hacia el umbral de 500 MB en Git; `verify.mjs` no comprueba existencia de `dist/404.html`, `dist/robots.txt`, `dist/acerca/index.html` y `dist/privacidad/index.html`; `/privacidad` debe divulgar explícitamente Cloudflare Web Analytics y Umami Cloud; y la redirección `www -> apex` requiere un registro DNS proxied (`AAAA 100::`) en Cloudflare.
* **Rationale & Recommendation**: Añadir tope sobre imágenes fuente en `src/content/articulos/`, incluir la verificación de páginas base en `verify.mjs` y documentar el registro DNS proxied para `www` y el alcance de `/privacidad`.

### `[structural-1-4]` Higiene de formato Markdown y pulido léxico menor - Severity: Nit
* **Reviewer Lens:** `egm-structural`, `egm-style`
* **Affected Scope:** Todo `FeatureRange` (líneas 1–325)
* **Discrepancy Description**: Encabezados/listas sin línea en blanco adyacente (`MD022`/`MD032` en L47–48, L125, L130, L158, L162, L167, L173, L288, L294, L306), dos puntos inconsistentes en negritas (`**Given**:` vs `**Pros:**`), espaciado desigual en listas numeradas, fila de Git dentro de la tabla titulada `Techos de Cloudflare`, siglas sin expandir en primera mención (`SSR`, `CMS`, `UTM`, `LCP/INP`, usar `RGPD`), calcos léxicos menores (`estilos con ámbito`, `deriva de paquetes`, `restricción dura`, `viven bajo`) y coloquialismos (`en ratos libres`, `listas de fábrica`).
* **Rationale & Recommendation**: Normalizar espaciado y puntuación Markdown, ajustar el título de la tabla NFR a `Límites gratuitos de Cloudflare y umbrales operativos` y pulir términos y siglas en español.
