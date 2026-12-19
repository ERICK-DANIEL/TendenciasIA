## Qué propone este documento

Propone construir y operar `tendenciasia.dev`, una publicación personal en español sobre noticias, análisis y tendencias de inteligencia artificial generada como sitio estático con Astro (`output: 'static'`) y desplegada en Cloudflare Workers with Static Assets a un costo fijo de $0/mes en infraestructura, sin base de datos, sin SSR y sin Worker interceptando peticiones. El flujo editorial ocurre en la computadora local del autor: se redactan borradores en MDX con apoyo de una skill local de Gemini, se añaden imágenes aportadas por el autor (convertidas a WebP con Sharp) y, solo bajo petición, gráficos declarativos Vega-Lite compilados a SVG estático en tiempo de build. Antes de publicar mediante `git push`, un script de verificación (`scripts/verify.mjs`) ejecuta la validación Zod, comprueba el aislamiento de borradores (`draft: true`), verifica tarjetas OpenGraph PNG (`1200×630` generadas con Satori y `@resvg/resvg-js`) y audita presupuestos de peso, seguridad y cuotas del plan gratuito de Cloudflare. La versión 1 cubre artículos bajo `/articulos/<slug>/` en cuatro categorías cerradas, rutas cortas de campaña (`/x/<slug>`, `/tt/<slug>`) y analítica sin cookies (Cloudflare Web Analytics y Umami Cloud Free), dejando reservados `/tutoriales/<slug>/` y el esquema base extensible para tutoriales en v2 y anuncios en el futuro.

## Cómo funciona el sistema existente, según este documento

Según este documento, actualmente no existe ningún sitio web ni base de código implementada: `/home/erick/Proyectos/TendenciasIA` es un repositorio Git vacío sin archivos de código. Lo único existente en operación son las publicaciones personales del autor en X (Twitter) y TikTok —que generan tráfico móvil en ráfagas sin ofrecer un archivo propio ni espacio para contexto técnico— y el dominio `tendenciasia.dev`, cuya renovación anual ya cubre el autor.

---

## Hallazgos de comprensión y autocontención

### Blocker

1. **Contradicción sobre el comportamiento de `draft: true` y el momento en que se ejecuta `npm run verify`**
   * **Severity**: Blocker
   * **Affected Scope**: CUJ 1 (línea 58), CUJ 4 (líneas 73–77), Arquitectura general (líneas 96–97), Sección 6 "Puerta de verificación local y CI" (líneas 200–207), Archivo 28 `README.md` (línea 442), Verification Plan (línea 451).
   * **Discrepancy Description & Rationale**: El documento especifica dos comportamientos opuestos para `draft: true` en `npm run verify` y un orden editorial inconsistente con las comprobaciones declaradas:
     * En CUJ 4 (líneas 75–77), "mantiene `draft: true`" se agrupa junto a YAML inválido o `sources[]` ausente bajo el resultado "El proceso falla con un diagnóstico específico que indica el archivo y campo erróneo".
     * En la sección 6 (línea 204) y en el Verification Plan (línea 451), un artículo con `draft: true` no hace fallar `npm run verify`; el script debe aprobar siempre que ese borrador quede excluido de `dist/articulos/`, `dist/og/`, `dist/sitemap-index.xml` y `dist/rss.xml`.
     * Además, las líneas 58, 96–97 y 442 describen el flujo `draft: true -> npm run dev -> npm run verify -> draft: false -> git push`. Si los artículos con `draft: true` se excluyen de `dist/`, ejecutar `npm run verify` antes de cambiar a `draft: false` impide validar localmente el HTML generado, la tarjeta OG, las imágenes WebP y los `_redirects` del artículo nuevo antes de subirlo a Cloudflare. Un lector no puede determinar si `draft: true` debe provocar fallo o exclusión silenciosa ni en qué paso debe ejecutarse `npm run verify`.

---

### Major

2. **Entorno de ejecución, formato e invocación no definidos para la skill local de Gemini**
   * **Severity**: Major
   * **Affected Scope**: Overview (línea 13), Non-Goals (línea 40), CUJ 1 (líneas 57–58), Diagrama (líneas 88–89), Sección 5 "Frontera de la skill local de Gemini" (líneas 192–196), Archivo 25 (líneas 428–430).
   * **Discrepancy Description & Rationale**: El documento hace referencia a `.gemini/skills/tendenciasia-redactor/SKILL.md` sin indicar qué CLI, agente o herramienta carga ese directorio, sin enlazar documentación del formato `SKILL.md` y sin explicar cómo el autor invoca la skill o le entrega el hilo de X (por ejemplo, copiando texto manualmente o pasando un enlace). Asimismo, la línea 40 afirma que el sistema "no invocará modelos generadores de imagen ni APIs de IA desde servidor o desde la skill", redacción ambigua frente al uso local de Gemini para redactar borradores.

3. **Relación y unicidad no especificadas entre `<slug-ascii>` en la carpeta y `slug` en el frontmatter**
   * **Severity**: Major
   * **Affected Scope**: Sección 2 "Contrato de contenido y topología de URLs" (líneas 126–128, 138, 150–153), Archivo 13 `src/content.config.ts` (línea 382).
   * **Discrepancy Description & Rationale**: El slug aparece tanto en el nombre del directorio (`src/content/articulos/YYYY-MM-DD-<slug-ascii>/`) como en el campo `slug` del frontmatter. El documento no especifica cuál es la fuente de verdad para construir la ruta `/articulos/<slug>/`, ni si el build o `scripts/verify.mjs` validan que ambos valores coincidan y que no existan slugs duplicados entre carpetas con fechas distintas.

4. **Interacción no explicada entre `Content-Security-Policy`, el script de tema en `BaseLayout.astro` y los scripts permitidos**
   * **Severity**: Major
   * **Affected Scope**: Sección 6 (línea 205), Sección 7 (línea 216), Seguridad y privacidad (línea 290), Archivo 8 `public/_headers` (línea 362), Archivo 20 `BaseLayout.astro` (línea 410), Archivo 26 `scripts/verify.mjs` (línea 434).
   * **Discrepancy Description & Rationale**: `public/_headers` restringe la `Content-Security-Policy` a `'self'`, Cloudflare Web Analytics y Umami Cloud sin detallar directivas (`script-src`, `style-src`), mientras que `BaseLayout.astro` (línea 410) incluye un script de tema ejecutado antes del pintado para evitar parpadeo y `/buscar/` carga Pagefind. No se explica cómo se ejecuta ese script de tema (archivo externo bloqueante o hash en CSP) ni cómo `scripts/verify.mjs` (líneas 205 y 434) distingue un `<script>` no autorizado dentro del artículo de los scripts legítimos del layout o componentes.

5. **Contradicción en la política de caché `immutable` para `/og/*`**
   * **Severity**: Major
   * **Affected Scope**: Sección 7 (línea 216), Rendimiento (línea 295), Archivo 8 `public/_headers` (línea 362).
   * **Discrepancy Description & Rationale**: Las líneas 216 y 295 aplican `Cache-Control: public, max-age=31536000, immutable` solo sobre `/_astro/*`. La línea 362 extiende esa misma caché inmutable de un año a `/og/*`, aunque `dist/og/<slug>.png` usa una URL fija sin hash de contenido. No se explica cómo se refrescaría la tarjeta OG si un artículo se actualiza (`updatedDate`) o corrige su título/portada.

6. **Mecanismo omitido para aplicar `X-Robots-Tag: noindex` solo en vistas previas y para configurar la redirección `www`**
   * **Severity**: Major
   * **Affected Scope**: Sección 7 (línea 212), Despliegue (línea 307), Archivo 28 `README.md` (línea 442).
   * **Discrepancy Description & Rationale**: El documento exige `X-Robots-Tag: noindex` únicamente en ramas de vista previa, pero `public/_headers` es un archivo estático único y no se explica qué mecanismo diferencia vista previa de producción (regla por host en `_headers`, regla en Cloudflare o generación condicional en build). Además, la línea 442 lista la redirección `www -> apex 301` dentro de la configuración de Cloudflare Workers Builds sin aclarar que las reglas de redirección de dominio se configuran en Cloudflare Rules/DNS.

7. **Prerrequisito no declarado para `wrangler` y límites sin documentar de Umami Cloud Free**
   * **Severity**: Major
   * **Affected Scope**: Sección 7 (líneas 219–220), Tabla de límites (líneas 298–304), Rollback (línea 308), Archivo 3 `package.json` (línea 342), Archivo 28 `README.md` (línea 442).
   * **Discrepancy Description & Rationale**: Las líneas 308 y 442 indican usar `wrangler rollback`, pero el documento no define `wrangler` como la CLI de Cloudflare ni lo incluye en `package.json` (línea 342), omitiendo cómo instalarlo o invocarlo. Por otro lado, a diferencia de los límites de Cloudflare (líneas 298–304), el documento no indica las cuotas del plan gratuito de Umami Cloud Free ni su comportamiento ante picos de tráfico (pérdida de eventos o riesgo de cobro).

---

### Nit

8. **Términos internos de proceso sin definir ("los 7 revisores Goldfish" y "EGM")**
   * **Severity**: Nit
   * **Affected Scope**: Additional Resources (línea 315) y pie del documento (líneas 456 y 458).
   * **Discrepancy Description & Rationale**: "los 7 revisores Goldfish" (línea 315) y la sigla "EGM" (líneas 456 y 458) son conceptos propios del proceso de elaboración del documento que no están definidos ni enlazados para un lector nuevo.

9. **Inconsistencias menores de denominación y reglas entre secciones**
   * **Severity**: Nit
   * **Affected Scope**: Líneas 33, 59, 77 vs. 204, 366, 451 (`sitemap.xml` / `sitemap-index.xml`); línea 189 vs. 386 (`es-MX` / `es-ES`); línea 75 vs. 165, 206, 434 (límite de 500 KB en imágenes).
   * **Discrepancy Description & Rationale**:
     * El mapa del sitio se nombra `sitemap.xml` en las líneas 33, 59 y 77, y `sitemap-index.xml` / `sitemap-0.xml` en las líneas 204, 366 y 451.
     * La línea 189 deja abierto el formato de fecha entre `'es-MX'` o `'es-ES'`, mientras que la línea 386 fija `'es-ES'`.
     * CUJ 4 (línea 75) sugiere que el bloqueo de `>500 KB` aplica a la imagen referenciada por el borrador, mientras que las líneas 165, 206 y 434 indican que se verifica sobre la imagen WebP emitida en `dist/_astro/`.

10. **Detalles incompletos en `<Callout />`, revisión de `authorTakeaway`, enlace de biografía de TikTok y ejecución de `npm test`**
    * **Severity**: Nit
    * **Affected Scope**: CUJ 3 (líneas 69–71), Sección 3 (línea 160), Sección 5 (línea 195), Sección 6 (líneas 200–207), Archivo 21 (línea 414), Archivo 26 (línea 434), Verification Plan (línea 447).
    * **Discrepancy Description & Rationale**:
      * `<Callout />` se menciona en las líneas 160 y 414 sin describir sus propiedades ni aclarar si la skill de Gemini puede insertarlo; la frase "por ejemplo" en la línea 160 deja abierta la lista de componentes MDX permitidos en v1.
      * La línea 195 indica que la skill genera `authorTakeaway` "(marcado para revisión humana)", sin especificar si existe un marcador literal bloqueado por `scripts/verify.mjs`.
      * CUJ 3 (líneas 69–71) incluye `https://tendenciasia.dev` como enlace en la biografía de TikTok, pero la sección 7 (líneas 213–215) solo genera rutas cortas con parámetros UTM por artículo (`/tt/<slug>`) y no una ruta corta para la portada.
      * No se indica si `npm test` (`vitest run`, líneas 342 y 447) forma parte de `npm run verify` / CI en Cloudflare o si se ejecuta únicamente de forma manual.

11. **Falta de enlaces a documentación externa de servicios y dependencias**
    * **Severity**: Nit
    * **Affected Scope**: Technical Plan (líneas 83, 170–177, 211–220), Tabla de límites de Cloudflare (líneas 298–304).
    * **Discrepancy Description & Rationale**: Los servicios y bibliotecas específicos referenciados (Cloudflare Workers with Static Assets, Cloudflare Workers Builds, Cloudflare Web Analytics, Umami Cloud, Astro, Vega-Lite, Satori, `@resvg/resvg-js`, Pagefind) carecen de enlaces a su documentación oficial, incluidos los techos del plan gratuito citados en la tabla de las líneas 298–304.
