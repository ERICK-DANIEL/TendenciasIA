# TendenciasIA (tendenciasia.dev)

*   **Author:** Erick Daniel Martinez Martinez
*   **Status:** Draft
*   **Date:** 2026-12-17

--------------------------------------------------------------------------------

## Overview

TendenciasIA (`tendenciasia.dev`) es una publicación personal en español dedicada a noticias, análisis y tendencias sobre inteligencia artificial, construida y operada por un único autor con cadencia irregular y un presupuesto fijo de \$0/mes en infraestructura (cubriendo solo la renovación anual del dominio). El sitio sirve como destino de lectura propio y más profundo para visitantes que provienen de campañas personales en X (Twitter) y TikTok.

La versión 1 cubre únicamente la publicación de artículos y noticias con un flujo editorial 100% local: detectar un tema en X, redactar el texto con apoyo de una skill personalizada de Gemini en la computadora del autor, incorporar imágenes aportadas manualmente por el autor, añadir un gráfico sencillo basado en datos solo cuando el autor lo pida, validar el paquete localmente y publicar sin escribir HTML a mano. Los tutoriales técnicos paso a paso quedan diferidos para una versión posterior, pero la estructura de rutas y metadatos se define desde la v1 para evitar migraciones destructivas o enlaces rotos en redes sociales.

## The Problem

Las publicaciones cortas en X y los videos de TikTok tienen alcance inicial, pero no ofrecen espacio para explicar contexto técnico ni construyen un archivo propio bajo control del autor. Sin embargo, lanzar un sitio personal de artículos de IA operado por una sola persona presenta cuatro problemas concretos:

1. **Fricción operativa frente a cadencia irregular:** Maquetar HTML a mano frena la publicación, pero montar un CMS dinámico con base de datos y editor web (tipo Tiptap) obliga a mantener autenticación, APIs, respaldos y seguridad para un solo autor que publica en ratos libres.
2. **Riesgo de caída y costos inesperados ante picos sociales:** El tráfico desde X y TikTok llega en ráfagas breves. Una arquitectura dinámica en capas gratuitas con límites diarios de solicitudes o almacenamiento facturado por excedentes puede dejar el sitio fuera de servicio o generar cobros justo cuando una publicación gana tracción.
3. **Baja confianza y mala experiencia móvil en artículos asistidos por IA:** Los visitantes llegan desde navegadores internos móviles (WebViews de X y TikTok) con caché fría y poca tolerancia a cargas lentas o tarjetas sociales rotas. Además, textos generados por IA sin fuentes verificables o con gráficos raster llenos de errores tipográficos pierden credibilidad y bloquean una futura monetización con anuncios.
4. **Ceguera de campañas y rotura futura de enlaces:** Los enlaces publicados en X y TikTok no pueden editarse después. Sin una política de URLs pensada para añadir tutoriales más adelante y sin atribución básica de campañas, se pierden visitas históricas y no se puede saber qué red social atrae lectores.

La solución propuesta es una plataforma editorial propia 100% estática sobre Cloudflare Workers with Static Assets, alimentada por archivos estructurados locales y validados antes de cada despliegue, separando el contenido del diseño visual y eliminando cualquier base de datos o backend en ejecución en la v1.

## Goals

*   **Costo operativo fijo de \$0/mes en infraestructura:** Alojar y servir `https://tendenciasia.dev` (con redirección `301` desde `www`) en Cloudflare sin requerir tarjeta de crédito ni exponerse a cobros por excedentes o cortes por cuota diaria ante picos de tráfico estático.
*   **Flujo editorial local sin escribir HTML a mano:** Permitir que el autor pase de un tema detectado en X a un artículo publicado mediante archivos locales estructurados, revisión en vista previa local y despliegue automático por Git, manteniendo compatibilidad total con edición manual en Markdown sin depender de Gemini.
*   **Integridad verificada antes de producción:** Impedir automáticamente el despliegue de artículos con metadatos inválidos, borradores (`draft: true`) filtrados a producción, imágenes faltantes o mayores a 500 KB, fuentes ausentes o tarjetas sociales incompletas.
*   **Experiencia móvil rápida y 100% en español para tráfico de X y TikTok:** Entregar páginas de artículo con menos de 50 KB de JavaScript comprimido, interfaz completamente localizada al español (`<html lang="es">`), tarjetas OpenGraph/X `1200×630` válidas y una portada que destaque artículos recientes sin depender de una estética de publicación diaria.
*   **Visuales legibles sin costo de APIs de imagen:** Optimizar en build las imágenes aportadas manualmente por el autor (WebP, objetivo <250 KB) y permitir gráficos sencillos deterministas basados en datos únicamente cuando el autor los solicite, manteniendo legibilidad en pantallas móviles de 375 px.
*   **Compatibilidad futura con tutoriales y anuncios:** Congelar rutas inmutables `/articulos/<slug>/` reservando `/tutoriales/<slug>/` para v2, exigir atribución de fuentes (`sources[]`) y dejar la base técnica SEO/legal (`/acerca`, `/privacidad`, `sitemap.xml`, `rss.xml`, `robots.txt`) lista sin incluir scripts de anuncios en v1.
*   **Medición gratuita de campañas X y TikTok:** Registrar rendimiento básico del sitio y atribuir visitas por canal de origen a \$0/mes.

## Non-Goals

*   **Tutoriales técnicos paso a paso en v1:** Guías de instalación, verificación periódica de versiones de herramientas y series de tutoriales quedan fuera de alcance en esta versión.
*   **Base de datos en ejecución, SSR o CMS web:** No se implementará Cloudflare D1, renderizado en servidor, autenticación de administrador ni un editor WYSIWYG en navegador (como Tiptap).
*   **Generación automática de imágenes raster con IA:** El sistema no invocará modelos generadores de imagen ni APIs de IA desde servidor o desde la skill; las imágenes las aporta el autor.
*   **Funciones comunitarias o multi-autor:** Sin cuentas de lectores, inicio de sesión, comentarios propios ni gestión de múltiples autores.
*   **Monetización activa con anuncios en v1:** No se integrará Google AdSense ni un gestor de consentimiento de cookies (CMP) en esta etapa.
*   **Almacenamiento externo de medios en Cloudflare R2 en v1:** Queda excluido mientras el repositorio y el build permanezcan por debajo de los umbrales de escala definidos, por requerir tarjeta de crédito y cobro automático por excedentes.

## Open Questions

Todas las preguntas arquitectónicas iniciales quedaron resueltas antes del Plan Técnico:
*   Gráficos bajo demanda: Vega-Lite compilado a SVG estático en tiempo de build.
*   Tarjetas `og:image` (`1200×630`): generación automática en build con Satori + `@resvg/resvg-js`.
*   Sistema de estilos CSS: CSS nativo con variables de diseño (tokens) y estilos con ámbito de Astro.
*   Catálogo cerrado de categorías v1: `noticias`, `modelos`, `herramientas`, `analisis`.

## Critical User Journeys (CUJs)

### CUJ 1: Publicación local de un artículo desde una tendencia en X

*   **Given**: El autor tiene clonado el repositorio local con el sitio y la skill de Gemini configurada, identificó un tema o hilo relevante en X y cuenta con al menos una imagen de portada local.
*   **When**: El autor genera el borrador con la skill (con `draft: true`, `sources[]` y, solo si lo pidió, un bloque de gráfico sencillo), copia sus imágenes en la carpeta del artículo, revisa y edita el texto en local, ejecuta la vista previa y la validación previa a publicación, cambia a `draft: false` y realiza `git push`.
*   **Then**: La validación local pasa sin errores, Cloudflare compila y publica los activos estáticos actualizados en `https://tendenciasia.dev/articulos/<slug>/` en pocos minutos, la portada y `rss.xml`/`sitemap.xml` incluyen el nuevo artículo, y el sitio sigue operando a \$0/mes sin intervención manual en HTML.

### CUJ 2: Lectura móvil desde un enlace compartido en X (Twitter)

*   **Given**: El autor comparte en X el enlace directo o enlace corto `/x/<slug>` de un artículo publicado.
*   **When**: Un usuario ve la tarjeta con imagen `1200×630`, título y descripción en X y toca el enlace desde la aplicación móvil (abriendo el navegador interno de X con caché fría).
*   **Then**: La página carga con HTML estático ligero (<50 KB de JS), imágenes WebP adaptadas al viewport móvil, interfaz 100% en español, fecha de publicación, fuentes originales clicables y, al final del artículo, enlaces a 2–3 artículos relacionados, perfiles sociales del autor y acción para compartir o copiar el enlace.

### CUJ 3: Aterrizaje desde TikTok vía enlace en biografía

*   **Given**: Un espectador ve un video de TikTok sobre un tema reciente de IA y entra al enlace de la biografía (`https://tendenciasia.dev` o `/tt/<slug>`).
*   **When**: La portada carga en el navegador interno móvil de TikTok.
*   **Then**: El usuario identifica de inmediato el artículo reciente mediante tarjetas visuales claras en la parte superior, accede al contenido completo sin fricción y la visita queda registrada con atribución del canal de origen cuando el navegador conserva parámetros o pasa por la ruta corta.

### CUJ 4: Bloqueo automático de un borrador defectuoso antes de producción

*   **Given**: Un borrador generado por la skill o editado manualmente contiene YAML inválido, falta `sources[]`, referencia una imagen inexistente o superior a 500 KB, omite `heroImageAlt` o mantiene `draft: true`.
*   **When**: El autor ejecuta el comando de verificación local antes de publicar (o el flujo de build de Cloudflare intenta compilar).
*   **Then**: El proceso falla con un diagnóstico específico que indica el archivo y campo erróneo, ningún borrador con `draft: true` aparece en el HTML generado ni en `sitemap.xml`/`rss.xml`, y la versión anterior en producción permanece intacta.

## Technical Plan (Architecture)

### 1. Arquitectura general y flujo de publicación

La plataforma opera como un generador de sitio 100% estático (**Astro** con `output: 'static'`) sin base de datos en ejecución, sin renderizado en servidor (SSR) y sin script de Worker interceptando peticiones. Todo el procesamiento (validación de esquemas, optimización de imágenes a WebP, compilación de gráficos Vega-Lite a SVG, generación de tarjetas PNG `1200×630` con Satori + Resvg, generación de `_redirects` y creación del índice de búsqueda Pagefind) ocurre en tiempo de build.

```text
[Computadora local del autor]
  1. Tema en X + Imágenes aportadas manualmente
  2. Skill local (.gemini/skills/tendenciasia-redactor/SKILL.md)
        |  emite index.mdx (draft: true) + opcional <VegaChart />
        v
  3. src/content/articulos/YYYY-MM-DD-<slug-ascii>/
        |-- index.mdx
        |-- hero.(jpg|png|webp)
        `-- (otras imágenes locales opcionales)
        |
  4. Revisión humana + vista previa (`npm run dev`) + `npm run verify`
        |  cambia draft: false -> `git push origin main`
        v
[GitHub] ---> [Cloudflare Workers Builds (Node fijado en .nvmrc)]
                 |-- astro check (TypeScript + Zod)
                 |-- astro build:
                 |     * HTML estático + CSS nativo + JSON-LD + RSS + Sitemap
                 |     * Sharp -> WebP responsivo [640, 1200]
                 |     * Vega-Lite -> SVG estático (0 KB JS)
                 |     * Satori + @resvg/resvg-js -> /og/<slug>.png (1200x630)
                 |     * Generación de dist/_redirects (/x/<slug>, /tt/<slug>)
                 |-- pagefind --site dist (índice estático en español)
                 `-- node scripts/verify.mjs (puerta bloqueante)
                       |
                       v
[Cloudflare Workers with Static Assets (wrangler.jsonc -> ./dist)]
   * Solicitudes y ancho de banda ilimitados a $0/mes (sin Worker JS)
   * Cabeceras de seguridad (_headers) y redirecciones (_redirects)
   * Apex canónico: https://tendenciasia.dev (www -> 301 apex)
                       |
        +--------------+--------------+
        v                             v
[WebViews móviles X / TikTok]   [Analítica $0/mes]
  * <50 KB JS en artículos        * Cloudflare Web Analytics (Core Web Vitals)
  * Tarjetas OG PNG 1200x630      * Umami Cloud Free (atribución UTM)
```

### 2. Contrato de contenido y topología de URLs

#### Estructura de directorios y URLs
*   Cada artículo es una carpeta autocontenida en `src/content/articulos/YYYY-MM-DD-<slug-ascii>/` con `index.mdx` (o `index.md`) y sus imágenes relativas colocadas en la misma carpeta. Eliminar o mover un artículo no deja archivos huérfanos.
*   Todas las rutas públicas de artículos v1 viven bajo `/articulos/<slug>/`. El prefijo `/tutoriales/<slug>/` y la carpeta `src/content/tutoriales/` quedan reservados para v2.
*   Los slugs son inmutables una vez publicados y deben cumplir ASCII kebab-case estricto (`^[a-z0-9]+(?:-[a-z0-9]+)*$`, sin acentos ni `ñ`). Cualquier renombrado excepcional exige agregar una regla `301` manual en `src/data/manual-redirects.txt` (fusionada en `dist/_redirects`).

#### Esquema Zod compartido (`src/content.config.ts`)
Se define un esquema base reutilizable (`baseContentSchema`) para que la futura colección `tutoriales` extienda el mismo contrato sin migrar artículos existentes:

```text
baseContentSchema:
  schemaVersion : literal(1)
  title         : string (min 10, max 95)        // acota el texto a máx. 3 líneas en Satori
  description   : string (min 40, max 160)       // meta description y resumen en tarjetas
  slug          : string (regex ^[a-z0-9]+(?:-[a-z0-9]+)*$)
  pubDate       : coerce.date()                  // ISO 8601
  updatedDate   : coerce.date().optional()       // correcciones/actualizaciones posteriores
  category      : enum('noticias', 'modelos', 'herramientas', 'analisis')
  tags          : array(kebab-case string, min 1, max 5)
  heroImage     : image()                        // ruta relativa validada por Astro
  heroImageAlt  : string (min 10, max 180)       // texto alternativo obligatorio en español
  authorTakeaway: string (min 40, max 400)       // valoración o contexto propio revisado por el autor
  sources       : array({ label: string(min 2), url: url() }, min 1)
  draft         : boolean (default true)
  shortLinks    : boolean (default true)         // genera /x/<slug> y /tt/<slug> en _redirects

articulosCollection = defineCollection({
  loader: glob({ pattern: '**/index.{md,mdx}', base: './src/content/articulos' }),
  schema: ({ image }) => baseContentSchema(image)
})
```

### 3. Pipelines de renderizado, medios y gráficos en build

#### Renderizado Markdown/MDX seguro
*   Astro usa `@astrojs/mdx` en modo estático. El pipeline Markdown desactiva HTML crudo embebido (`allowDangerousHtml: false`) para evitar que texto copiado desde X inyecte `<script>`, `<iframe>` o `<svg>` arbitrarios.
*   Los únicos componentes permitidos dentro de MDX en v1 son componentes explícitos del repositorio importados o expuestos por diseño (por ejemplo, `<VegaChart />` y `<Callout />`).

#### Imágenes aportadas por el autor (Sharp -> WebP)
*   El autor guarda sus imágenes en la carpeta del artículo (`./hero.png`, `./figura-1.jpg`, etc.).
*   En tiempo de build, el componente `<Image />` de Astro (respaldado por `sharp`) convierte los activos a WebP con ancho máximo de `1600px`, dos variantes responsivas acotadas (`widths={[640, 1200]}`) y atributos explícitos `width` y `height` para eliminar desplazamientos de diseño (CLS).
*   La puerta de verificación (`scripts/verify.mjs`) advierte si una imagen WebP emitida supera `250 KB` y bloquea el build si supera `500 KB`, evitando degradación en redes celulares y controlando el límite de 20,000 archivos de Cloudflare.

#### Gráficos deterministas bajo demanda (`src/components/VegaChart.astro`)
*   Solo se inserta un gráfico cuando el autor lo pide explícitamente al redactar un artículo.
*   Interfaz MDX: `<VegaChart title="..." caption="..." alt="..." spec={{ ... }} />`.
*   **Mecanismo en build:** `VegaChart.astro` valida que `spec` sea un objeto Vega-Lite con datos declarativos (`data.values` embebido, sin cargas remotas `data.url` que fallen o filtren peticiones externas), aplica una configuración de tema alineada con la tipografía del sitio y límites móviles (`width: 'container'` o ancho base `560px` con `viewBox` escalable para pantallas de `375px`), compila vía `vegaLite.compile(spec)` -> `vega.parse(vgSpec)` -> `view.toSVG()`, y renderiza el SVG dentro de un `<figure>` con `<figcaption>` y `role="img"` + `aria-label={alt}`.
*   Resultado: 0 KB de JavaScript en cliente, texto en español exacto y números verificables en Git.

#### Tarjetas sociales `og:image` (`src/pages/og/[slug].png.ts`)
*   Endpoint estático de Astro (`getStaticPaths()` iterando únicamente artículos con `draft === false`).
*   Usa `satori` + `@resvg/resvg-js` con archivos de fuente locales (`.ttf`/`.otf` en `src/assets/fonts/`) para evitar descargas de red durante el build.
*   Cada tarjeta de `1200×630` PNG combina fondo oscuro editorial de la marca, etiqueta de categoría, título del artículo (truncado de seguridad a máximo 95 caracteres / 3 líneas), fecha en español, dominio `tendenciasia.dev` y miniatura recortada de `heroImage` (preprocesada con `sharp` a buffer JPEG/PNG incrustado en base64 para Satori).
*   Para evitar incompatibilidades de binarios nativos de `@resvg/resvg-js` entre el entorno local y Cloudflare Workers Builds (Linux x64), se fija la versión de Node en `.nvmrc` y la dependencia exacta en `package-lock.json`, con un paso en `scripts/verify.mjs` que comprueba que cada archivo `dist/og/<slug>.png` existe, mide `1200×630` y pesa `<500 KB`.
*   Cada página `/articulos/<slug>/` emite en `<head>`: `<link rel="canonical">`, `og:title`, `og:description`, `og:type="article"`, `og:url`, `og:locale="es_ES"`, `og:image` (URL HTTPS absoluta `https://tendenciasia.dev/og/<slug>.png`), `twitter:card="summary_large_image"` y JSON-LD (`BlogPosting`, `inLanguage: "es"`).

### 4. Sistema visual CSS nativo y experiencia móvil (X / TikTok)

*   **CSS nativo sin framework externo:**
    *   `src/styles/tokens.css`: define paleta, colores semánticos para modo claro/oscuro (`prefers-color-scheme` más atributo `[data-theme]` opcional), escala tipográfica fluida con `clamp()`, anchos máximos de columna de lectura (`68ch`) y espaciados.
    *   `src/styles/prose.css`: estilos tipográficos para encabezados, párrafos, listas, citas, bloques de código, tablas con desplazamiento horizontal seguro en móvil y figuras `<VegaChart />`.
    *   Estilos encapsulados en bloques `<style>` dentro de cada componente `.astro`.
*   **Diseño de portada y lectura adaptado a cadencia irregular:**
    *   La portada (`/`) prioriza una tarjeta principal destacada + grilla visual de artículos recientes (orientada a visitantes que aterrizan desde el enlace en biografía de TikTok), sin estética de "último minuto" ni barras de hora que hagan parecer inactivo el sitio.
    *   La navegación superior genera enlaces únicamente para las categorías del enum que tengan al menos un artículo publicado (`count > 0`), evitando secciones vacías al inicio.
    *   Cada artículo muestra arriba categoría, título, fecha en español (`Intl.DateTimeFormat('es-MX', ...)` o `'es-ES'`), portada y bloque de valoración del autor (`authorTakeaway`); al final incluye bloque de fuentes clicables (`sources[]`), 2–3 artículos relacionados precalculados en build (por categoría y etiquetas compartidas), enlaces a los perfiles de X y TikTok del autor, botón de copiar enlace/compartir nativo y acceso al feed `/rss.xml`.
*   **Presupuesto de JavaScript:** La lectura de un artículo funciona con 0 KB obligatorios de JS. Los únicos scripts opcionales en cliente son el botón de tema/copiar enlace (<3 KB en total), el script diferido de Pagefind cuando el usuario abre `/buscar` y los scripts ligeros de analítica (<15 KB totales), manteniéndose por debajo del límite de 50 KB comprimidos.

### 5. Frontera de la skill local de Gemini

*   Ubicación versionada en el repositorio: `.gemini/skills/tendenciasia-redactor/SKILL.md` junto a `.gemini/skills/tendenciasia-redactor/references/content_contract.md`.
*   **Responsabilidades permitidas:** Dado un tema o hilo de X y la ruta de imágenes entregadas por el autor, redactar el borrador en español dentro de `src/content/articulos/YYYY-MM-DD-<slug-ascii>/index.mdx` cumpliendo el esquema Zod, inicializar `draft: true`, poblar `sources[]` y `authorTakeaway` (marcado para revisión humana) y añadir `<VegaChart />` únicamente si el autor lo pidió.
*   **Restricciones duras:** La skill no genera imágenes raster, no escribe HTML/CSS de plantilla, no modifica archivos fuera de `src/content/articulos/` y no cambia `draft: false` ni ejecuta `git push` sin revisión explícita del autor. Su estilo de redacción se refinará iterativamente tras los primeros artículos reales sin romper el contrato de esquema.

### 6. Puerta de verificación local y CI (`npm run verify`)

Un script Node determinista (`scripts/verify.mjs`) se ejecuta localmente antes de hacer `git push` y como parte del comando de build en Cloudflare Workers Builds:

1.  **Tipos y esquema:** Ejecuta `astro check` (valida Zod en todos los archivos de `src/content/articulos/`).
2.  **Compilación completa:** Ejecuta `astro build` y `npx pagefind --site dist`.
3.  **Aislamiento de borradores:** Lee el frontmatter de `src/content/articulos/` y verifica que ningún `slug` con `draft: true` aparezca en `dist/articulos/`, `dist/og/`, `dist/sitemap-index.xml`, `dist/sitemap-0.xml` ni `dist/rss.xml`.
4.  **Integridad de HTML, SEO y tarjetas OG:** Inspecciona cada `dist/articulos/<slug>/index.html` publicado verificando `<html lang="es">`, `<link rel="canonical">` absoluto, `og:image` apuntando a un PNG existente en `dist/og/<slug>.png` (<500 KB y `1200×630`), presencia de enlaces de fuentes y ausencia de `<script>` no autorizados dentro del cuerpo del artículo.
5.  **Presupuestos de peso y cuotas Cloudflare:** Verifica que ninguna imagen WebP de artículo en `dist/_astro/` supere `500 KB`, que el JavaScript referenciado por páginas de artículo pese `<50 KB` comprimido, y que el conteo total de archivos en `dist/` permanezca debajo del umbral de alerta de `10,000` archivos (50% del límite gratuito de `20,000` de Cloudflare).
6.  **Integridad de enlaces locales y `_redirects`:** Comprueba que todas las rutas internas referenciadas y destinos de `dist/_redirects` resuelvan a archivos existentes en `dist/`.

### 7. Despliegue en Cloudflare, rutas cortas y analítica

*   **Cloudflare Workers with Static Assets (`wrangler.jsonc`):** Define `name: "tendenciasia"`, `compatibility_date` fija y `assets: { directory: "./dist", not_found_handling: "404-page" }`, sin campo `main`. Al no ejecutar código de Worker, todas las peticiones se atienden directamente desde la capa de activos estáticos sin consumir la cuota de 100,000 invocaciones/día.
*   **Dominio y redirección canónica:** `https://tendenciasia.dev` como dominio principal; regla de redirección `301` en Cloudflare desde `www.tendenciasia.dev/*` hacia `https://tendenciasia.dev/$1`, HTTPS forzado y despliegues de ramas de vista previa protegidos con cabecera `X-Robots-Tag: noindex`.
*   **Rutas cortas de campaña (`dist/_redirects`):** Una integración de build de Astro genera `dist/_redirects` combinando las redirecciones manuales permanentes (`301`) con entradas por artículo publicado (`shortLinks: true`):
    *   `/x/<slug> /articulos/<slug>/?utm_source=x&utm_medium=social 302`
    *   `/tt/<slug> /articulos/<slug>/?utm_source=tiktok&utm_medium=social 302`
*   **Seguridad (`public/_headers`):** Define `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Cache-Control: public, max-age=31536000, immutable` en `/_astro/*` y una `Content-Security-Policy` restrictiva que solo autoriza orígenes propios, Cloudflare Web Analytics y el endpoint de Umami Cloud.
*   **Analítica y monitoreo (\$0/mes):**
    *   **Cloudflare Web Analytics:** Activado en el dominio para medir Core Web Vitals (LCP, INP, CLS) y tráfico agregado sin cookies.
    *   **Umami Cloud Free:** Script ligero sin cookies (`defer`, controlado por variable pública `PUBLIC_UMAMI_WEBSITE_ID` para omitirse en local/preview) que conserva `utm_source` y `utm_medium` de las campañas en X y TikTok.
    *   **Operación:** Alertas por correo de Cloudflare Workers Builds ante fallos de despliegue y un monitor gratuito externo (UptimeRobot o Better Stack) verificando `https://tendenciasia.dev/` y `https://tendenciasia.dev/rss.xml`.

## Alternatives Considered

### Alternative A: CMS propio con Cloudflare D1 + Workers SSR + editor Tiptap

*   **Pros:** Permite editar y publicar artículos directamente desde un panel en el navegador sin ejecutar builds ni depender de Git local.
*   **Cons:** Duplica la fuente de verdad frente al flujo local con Gemini, exige construir autenticación de administrador, APIs CRUD, sanitización contra XSS y respaldos, y expone el sitio al límite gratuito de 100,000 solicitudes/día de Cloudflare Workers y 5 millones de filas leídas/día de D1, generando caídas ante picos virales de X o TikTok.
*   **Reason for Rejection:** Rejected by author: contradice el flujo editorial 100% local, añade superficie de seguridad y mantenimiento innecesaria para un solo autor y pone en riesgo la disponibilidad gratuita durante picos sociales.

### Alternative B: Plataforma de publicación gestionada con dominio propio (ej. Hashnode)

*   **Pros:** Cero mantenimiento de código, SEO y tarjetas sociales listas de fábrica y alojamiento gratuito con dominio personalizado.
*   **Cons:** Control limitado sobre el diseño visual, la estructura de rutas, los componentes de gráficos declarativos y la futura integración de tutoriales propios o anuncios.
*   **Reason for Rejection:** Rejected by author: el proyecto busca construir y controlar una plataforma personal propia, con control directo del diseño visual y evolución futura.

### Alternative C: Hugo como generador estático en lugar de Astro

*   **Pros:** Binario único sin árbol de dependencias Node (`node_modules`), tiempos de compilación mínimos y menor riesgo de deriva de paquetes tras meses sin publicar.
*   **Cons:** No ofrece validación tipada de esquemas tipo Zod integrada con TypeScript ni ergonomía nativa de componentes MDX para incrustar gráficos Vega-Lite en build o futuros tutoriales interactivos, y requiere pipelines externos para generar tarjetas OG con Satori.
*   **Reason for Rejection:** Rejected by author: Astro en `output: 'static'` encaja mejor con el contrato tipado (Zod), los gráficos Vega-Lite en MDX, Satori/Resvg y la expansión a tutoriales en v2, manteniendo 0 KB de JS obligatorio en lectura y mitigando la deriva de Node mediante `.nvmrc` y dependencias fijas.

### Alternative D: Generación automática de imágenes raster y gráficos con modelos de imagen IA

*   **Pros:** Evita buscar o preparar imágenes manualmente para cada artículo.
*   **Cons:** Los modelos generadores de imagen raster suelen deformar texto en español e inventar cifras en gráficos cuantitativos, dependen de cuotas gratuitas cambiantes o costos por imagen, y producen PNGs pesados (1.5–5 MB) que degradan el rendimiento móvil.
*   **Reason for Rejection:** Rejected by author: el autor aportará directamente las imágenes de cada artículo (eliminando riesgo de cuotas o cobros de APIs de imagen), y los gráficos sencillos solo se generarán bajo demanda en formato determinista con Vega-Lite.

### Alternative E: Panel web privado en `tendenciasia.dev` llamando a APIs de Gemini en servidor

*   **Pros:** Permite redactar artículos desde cualquier navegador o teléfono sin usar la computadora local.
*   **Cons:** Requiere backend protegido con autenticación, gestión de llaves privadas en producción y exposición a costos o límites de cuota de APIs de IA en servidor.
*   **Reason for Rejection:** Rejected by author: todo el flujo de redacción con Gemini se ejecuta localmente en la computadora del autor para mantener costo \$0 y evitar backend en producción.

### Alternative F: Almacenamiento de imágenes en Cloudflare R2 desde v1

*   **Pros:** Evita guardar binarios de imagen en el repositorio Git y ofrece 10 GB y 10 millones de lecturas gratuitas mensuales sin costo de egreso.
*   **Cons:** Exige registrar una tarjeta de crédito y cobra excedentes automáticamente sin corte duro; una imagen viral o enlazada externamente sin caché estricta podría generar cargos.
*   **Reason for Rejection:** Descartada para v1 por incumplir la restricción dura de \$0/mes sin tarjeta ni riesgo de cobro. Las imágenes comprimidas a WebP (<250 KB) dentro de los activos estáticos cubren cientos de artículos sin costo; R2 solo se reevaluará si el repositorio supera 500 MB o `dist/` supera 10,000 archivos.

### Alternative G: Incluir tutoriales de instalación y uso en la versión 1

*   **Pros:** Amplía el tipo de contenido desde el lanzamiento inicial con guías prácticas paso a paso.
*   **Cons:** Las herramientas de IA cambian flags, instaladores y flujos en cuestión de semanas, introduciendo una alta deuda de verificación y actualización que bloquea lanzar la plataforma base con un solo autor.
*   **Reason for Rejection:** Rejected by author: pospuesto para v2 para lanzar primero la infraestructura editorial de artículos, dejando reservados `/tutoriales/<slug>/` y el esquema base extensible desde v1.

### Alternative H: Componentes Astro propios en SVG o Mermaid en build para gráficos

*   **Pros:** Los componentes propios eliminan dependencias externas de gráficos; Mermaid cubre diagramas de flujo con texto compacto.
*   **Cons:** Los componentes propios limitan los tipos de gráfico a los programados manualmente; Mermaid en build suele requerir Chromium/Playwright headless y ofrece menor control numérico y tipográfico en español en pantallas de 375 px.
*   **Reason for Rejection:** Rejected by author: se seleccionó Vega-Lite compilado a SVG estático en build por cubrir gráficos cuantitativos variados con escalas exactas y 0 KB de JS en cliente sin navegador headless.

### Alternative I: Recorte automático de `heroImage` con Sharp (con o sin `ogImage` manual)

*   **Pros:** Cero dependencias adicionales y builds más rápidos reutilizando `sharp` de Astro.
*   **Cons:** No genera una tarjeta editorial consistente con título, categoría y marca `tendenciasia.dev`, y recorta partes importantes si la portada original no tiene proporción horizontal `1.91:1`.
*   **Reason for Rejection:** Rejected by author: se seleccionó generación automática de tarjeta editorial `1200×630` en PNG mediante Satori + `@resvg/resvg-js`.

### Alternative J: Tailwind CSS v4 + `@tailwindcss/typography`

*   **Pros:** Acelera iteraciones de diseño mediante utilidades y ofrece estilos tipográficos preconstruidos con `prose`.
*   **Cons:** Añade dependencias acopladas al ciclo de versiones de Vite/Tailwind y llena las plantillas `.astro` con listas largas de clases de utilidad.
*   **Reason for Rejection:** Rejected by author: se seleccionó CSS nativo con variables de diseño (`tokens.css`, `prose.css`) y estilos con ámbito de Astro para evitar dependencias CSS externas y mantener control directo del diseño editorial.

--------------------------------------------------------------------------------

## Non-Functional Requirements

### Seguridad y privacidad
*   **Prevención de inyección desde contenido:** `allowDangerousHtml: false` en el renderizado Markdown/MDX; prohibición de `<script>`, `<iframe>` o `<svg>` crudo en artículos, verificada por `scripts/verify.mjs`.
*   **Cabeceras HTTP (`public/_headers`):** `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` restrictiva y `Content-Security-Policy` que solo permite orígenes propios, Cloudflare Web Analytics y Umami Cloud.
*   **Privacidad y cumplimiento futuro:** En v1 el sitio no utiliza cookies ni cuentas de usuario (Cloudflare Web Analytics y Umami Cloud operan sin cookies). Si en una versión futura se activa Google AdSense u otra red basada en cookies, será requisito previo integrar un gestor de consentimiento (CMP) para lectores de España y la Unión Europea conforme a GDPR/ePrivacy.
*   **Higiene de credenciales:** Ninguna llave de API ni secreto reside en el repositorio ni en la skill de Gemini (`.gitignore` cubre `.env*`); las cuentas de GitHub y Cloudflare deben operar con autenticación de dos factores (2FA).

### Rendimiento, latencia y límites de Cloudflare (\$0/mes)
*   **Presupuestos de cliente móvil (WebViews X / TikTok):** <50 KB de JavaScript comprimido en páginas de artículo (0 KB necesarios para lectura base), imágenes WebP con ancho máximo 1600 px y peso objetivo <250 KB (bloqueo en build si >500 KB), tarjetas OG PNG `1200×630` <500 KB y `Cache-Control: public, max-age=31536000, immutable` sobre `/_astro/*`.
*   **Techos de Cloudflare Workers with Static Assets (Plan Gratuito):**

| Recurso | Techo gratuito | Margen y control en diseño |
| --- | --- | --- |
| Solicitudes y ancho de banda estático | Ilimitados (sin Worker interceptando) | `wrangler.jsonc` sin campo `main`; 0 consumo de la cuota de 100k/día de Workers |
| Archivos por despliegue | 20,000 archivos máx. | Variantes de imagen acotadas a `[640, 1200]`; alerta automática en `verify.mjs` a partir de 10,000 archivos |
| Tamaño máximo por archivo | 25 MiB | Imágenes bloqueadas en `>500 KB`; OG PNG bloqueado en `>500 KB` |
| Minutos de build | 3,000 min/mes (20 min timeout/build) | Build estático ligero con fuentes locales y sin descargas de red en Satori/Vega |
| Tamaño de repositorio Git | Sin cobro directo (riesgo de clon lento) | Umbral explícito: reevaluar R2 solo si el repo supera `500 MB` o `dist/` supera `10,000` archivos |

### Despliegue, rollback y operabilidad en cadencia irregular
*   **Despliegue seguro:** Push a `main` dispara Cloudflare Workers Builds ejecutando `npm run verify` antes de publicar; si cualquier comprobación falla, producción permanece en la versión previa. Las ramas de vista previa llevan cabecera `X-Robots-Tag: noindex`.
*   **Rollback inmediato:** Restauración en segundos mediante Cloudflare Workers Versions (`wrangler rollback` o panel web) o `git revert` sobre `main`.
*   **Estabilidad tras pausas largas:** Versión exacta de Node fijada en `.nvmrc` y en la variable `NODE_VERSION` de Cloudflare Workers Builds, dependencias bloqueadas con `package-lock.json`, alertas por correo ante fallos de build y monitor gratuito externo comprobando `https://tendenciasia.dev/` y `/rss.xml`.

--------------------------------------------------------------------------------

### Additional Resources

*   [concepts_brief.md](./concepts_brief.md): Síntesis inicial y auditoría paralela de los 7 revisores Goldfish.

### Future Improvements

*   **Tutoriales técnicos (v2):** Nueva colección `src/content/tutoriales/` bajo `/tutoriales/<slug>/` extendiendo `baseContentSchema` con campos específicos (`series`, `order`, `prerequisites`, `lastVerified`).
*   **Monetización opcional con anuncios:** Activación futura mediante configuración global con `public/ads.txt`, contenedores reservados con altura fija (`min-height`) para evitar CLS y un CMP para visitantes de la UE/España.
*   **Retención por boletín externo:** Integración opcional de un formulario ligero conectado a un proveedor gratuito externo de boletín sin introducir base de datos ni cuentas propias.
*   **Descarga de medios a R2:** Migración controlada a Cloudflare R2 con reglas estrictas de caché en el borde únicamente al cruzar 500 MB en Git o 10,000 archivos en `dist/`.

--------------------------------------------------------------------------------

## Detailed Implementation Plan

Todas las piezas necesarias para implementar la versión 1 de `tendenciasia.dev` se listan en una única secuencia de archivos a crear dentro del repositorio `/home/erick/Proyectos/TendenciasIA` (actualmente un repositorio Git vacío sin archivos de código).

### Target Files to Create/Modify

#### 1. `.gitignore` (Create)
*   **Type / Scope**: Configuración Git
*   **Proposed Changes**: Excluir `node_modules/`, `dist/`, `.astro/`, `.wrangler/`, `.env`, `.env.*` (manteniendo `.env.example`), archivos temporales del sistema operativo y cachés locales para impedir que secretos o artefactos de build entren a Git.

#### 2. `.nvmrc` (Create)
*   **Type / Scope**: Configuración de entorno Node
*   **Proposed Changes**: Fijar una versión exacta de Node LTS (`22.14.0`) coincidente con `NODE_VERSION` en Cloudflare Workers Builds para evitar fallos de compilación tras meses de inactividad.

#### 3. `package.json` (Create)
*   **Type / Scope**: Manifiesto de proyecto y scripts
*   **Proposed Changes**: Declarar scripts `dev` (`astro dev`), `check` (`astro check`), `build` (`astro build && npx pagefind --site dist`), `preview` (`astro preview`), `test` (`vitest run`) y `verify` (`node scripts/verify.mjs`). Fijar dependencias mínimas: `astro`, `@astrojs/mdx`, `@astrojs/sitemap`, `@astrojs/rss`, `sharp`, `vega`, `vega-lite`, `satori`, `@resvg/resvg-js`, `pagefind`, `typescript` y `vitest`.

#### 4. `tsconfig.json` (Create)
*   **Type / Scope**: Configuración TypeScript
*   **Proposed Changes**: Extender `astro/tsconfigs/strict` y definir alias de rutas (`@components/*`, `@layouts/*`, `@styles/*`, `@lib/*`, `@data/*`) para importaciones limpias y verificación estática en `astro check`.

#### 5. `astro.config.mjs` (Create)
*   **Type / Scope**: Configuración de Astro
*   **Proposed Changes**: Fijar `site: 'https://tendenciasia.dev'`, `output: 'static'` y `trailingSlash: 'always'`. Registrar `@astrojs/mdx`, `@astrojs/sitemap` (filtrando borradores y rutas internas) y la integración propia `generateRedirectsIntegration()`. Configurar Markdown con `allowDangerousHtml: false` y resaltado de sintaxis estático (Shiki), sin adaptador SSR.

#### 6. `wrangler.jsonc` (Create)
*   **Type / Scope**: Configuración de despliegue Cloudflare Workers with Static Assets
*   **Proposed Changes**: Configurar `name: "tendenciasia"`, `compatibility_date` fija y `assets: { directory: "./dist", not_found_handling: "404-page" }`. Omitir explícitamente el campo `main` para operar 100% como activos estáticos con 0 invocaciones de Worker.

#### 7. `.env.example` (Create)
*   **Type / Scope**: Plantilla de variables públicas
*   **Proposed Changes**: Documentar las variables públicas opcionales `PUBLIC_UMAMI_WEBSITE_ID`, `PUBLIC_UMAMI_SCRIPT_URL`, `PUBLIC_X_URL` y `PUBLIC_TIKTOK_URL` sin incluir credenciales ni secretos.

#### 8. `public/_headers` (Create)
*   **Type / Scope**: Cabeceras HTTP y caché en Cloudflare
*   **Proposed Changes**: Aplicar `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` restrictiva y `Content-Security-Policy` limitada a `'self'`, Cloudflare Web Analytics y Umami Cloud en `/*`. Configurar `Cache-Control: public, max-age=31536000, immutable` en `/_astro/*` y `/og/*`.

#### 9. `public/robots.txt` (Create)
*   **Type / Scope**: SEO técnico
*   **Proposed Changes**: Permitir rastreo en producción (`User-agent: *`, `Allow: /`) y declarar `Sitemap: https://tendenciasia.dev/sitemap-index.xml`.

#### 10. `public/favicon.svg` (Create)
*   **Type / Scope**: Identidad visual estática
*   **Proposed Changes**: Icono SVG ligero de `tendenciasia.dev` para pestañas del navegador y marcadores móviles.

#### 11. `src/data/site.ts` (Create)
*   **Type / Scope**: Metadatos y catálogo de categorías
*   **Proposed Changes**: Centralizar título del sitio, descripción base en español, nombre del autor (`Erick Daniel Martinez Martinez`), dominio canónico, enlaces a X y TikTok (leyendo de `import.meta.env` con fallback limpio) y diccionario tipado de etiquetas/descripciones para las 4 categorías cerradas (`noticias`, `modelos`, `herramientas`, `analisis`).

#### 12. `src/data/manual-redirects.txt` (Create)
*   **Type / Scope**: Registro versionado de redirecciones permanentes
*   **Proposed Changes**: Archivo de texto inicializado con comentarios de formato para registrar redirecciones `301` manuales si algún slug llegara a cambiar en el futuro, fusionado en `dist/_redirects` durante el build.

#### 13. `src/content.config.ts` (Create)
*   **Type / Scope**: Contrato de contenido y validación Zod
*   **Proposed Changes**: Exportar `baseContentSchema(image)` (campos `schemaVersion: 1`, `title` 10–95, `description` 40–160, `slug` ASCII kebab-case estricto, `pubDate`, `updatedDate` opcional, `category` enum de 4 valores, `tags` 1–5 en kebab-case, `heroImage`, `heroImageAlt` 10–180, `authorTakeaway` 40–400, `sources` arreglo no vacío de `{ label, url }`, `draft` default `true`, `shortLinks` default `true`) y registrar la colección `articulos` con cargador `glob` sobre `./src/content/articulos/**/index.{md,mdx}`, dejando el mismo contrato preparado para que v2 agregue `tutoriales`.

#### 14. `src/lib/articles.ts` (Create)
*   **Type / Scope**: Utilidades de consulta y formato editorial
*   **Proposed Changes**: Implementar funciones puras `getPublishedArticles()` (excluye `draft: true` y ordena por `pubDate` descendente), `getActiveCategories()` (devuelve solo categorías con `count > 0`), `getRelatedArticles(current, limit = 3)` (puntúa por misma categoría + etiquetas compartidas + fecha reciente), `formatSpanishDate(date)` usando `Intl.DateTimeFormat('es-ES', ...)` y `estimateReadingTimeMinutes(body)`.

#### 15. `src/lib/vega.ts` (Create)
*   **Type / Scope**: Compilador en build de gráficos Vega-Lite
*   **Proposed Changes**: Exponer `compileVegaLiteToSvg(spec)` que valida que `spec` contenga datos declarativos locales (`data.values`) y rechaza `data.url` externas, aplica defaults de legibilidad móvil (`width: 560` escalable por `viewBox`, fondo transparente, tipografía coherente con los tokens del sitio), ejecuta `vega-lite` -> `vega.parse` -> `view.toSVG()` y devuelve un string SVG limpio sin elementos `<script>`.

#### 16. `src/assets/fonts/PlusJakartaSans-Regular.ttf` y `src/assets/fonts/PlusJakartaSans-Bold.ttf` (Create)
*   **Type / Scope**: Recursos tipográficos locales para Satori
*   **Proposed Changes**: Incluir las fuentes locales con soporte completo de diacríticos en español (`á, é, í, ó, ú, ñ, ¿, ¡`) para renderizar tarjetas OG sin llamadas de red durante el build.

#### 17. `src/lib/og.ts` (Create)
*   **Type / Scope**: Generador de tarjetas sociales `1200×630`
*   **Proposed Changes**: Exponer `renderArticleOgPng({ title, categoryLabel, dateLabel, heroImagePath })` y `renderDefaultOgPng()`. Lee las fuentes desde `src/assets/fonts/`, redimensiona `heroImagePath` con `sharp` a una miniatura JPEG base64 acotada, construye el árbol de nodos de `1200×630` con Satori (marca `tendenciasia.dev`, pastilla de categoría, título truncado de seguridad a 3 líneas, fecha en español y miniatura) y rasteriza a PNG con `@resvg/resvg-js`.

#### 18. `src/integrations/generate-redirects.ts` (Create)
*   **Type / Scope**: Integración de build de Astro
*   **Proposed Changes**: Hook `astro:build:done` que combina `src/data/manual-redirects.txt` con las rutas cortas generadas para cada artículo publicado (`draft: false` y `shortLinks: true`): `/x/<slug> /articulos/<slug>/?utm_source=x&utm_medium=social 302` y `/tt/<slug> /articulos/<slug>/?utm_source=tiktok&utm_medium=social 302`, escribiendo `dist/_redirects`.

#### 19. `src/styles/tokens.css`, `src/styles/global.css` y `src/styles/prose.css` (Create)
*   **Type / Scope**: Sistema de diseño CSS nativo
*   **Proposed Changes**: Definir paleta clara/oscura (`prefers-color-scheme` + `[data-theme]`), escala tipográfica con `clamp()`, ancho de lectura `68ch`, contenedores estables para evitar CLS, estilos base accesibles y reglas editoriales en español para encabezados, citas, listas, tablas con desplazamiento horizontal móvil y figuras `<VegaChart />`.

#### 20. `src/layouts/BaseLayout.astro` y `src/layouts/ArticleLayout.astro` (Create)
*   **Type / Scope**: Plantillas base y de artículo
*   **Proposed Changes**: `BaseLayout.astro` renderiza `<html lang="es">`, meta tags OpenGraph/X absolutos, canonical, JSON-LD, script mínimo (<1 KB) de tema antes del pintado para evitar parpadeo, encabezado/pie y carga condicional en producción del script sin cookies de Umami Cloud. `ArticleLayout.astro` compone cabecera del artículo, portada `<Image />` WebP (`widths={[640, 1200]}`), `AuthorTakeaway`, cuerpo `prose`, `SourceList`, `ShareAndFollow` y `RelatedArticles`.

#### 21. `src/components/SiteHeader.astro`, `SiteFooter.astro`, `ArticleCard.astro`, `VegaChart.astro`, `Callout.astro`, `AuthorTakeaway.astro`, `SourceList.astro`, `ShareAndFollow.astro` y `RelatedArticles.astro` (Create)
*   **Type / Scope**: Componentes UI y MDX de Astro
*   **Proposed Changes**: Implementar la barra superior filtrada por `getActiveCategories()`, pie de página con enlaces legales/RSS/redes, tarjetas responsivas de portada y archivo, bloque `<VegaChart />` invocando `src/lib/vega.ts` en build, bloque `<Callout />`, caja de criterio editorial (`authorTakeaway`), lista de fuentes externas seguras, bloque de cierre con botón ligero de compartir/copiar enlace (<1.5 KB JS) + perfiles X/TikTok, y sección de 2–3 artículos relacionados.

#### 22. `src/pages/index.astro`, `src/pages/articulos/[slug].astro`, `src/pages/categorias/[category].astro`, `src/pages/buscar.astro`, `src/pages/acerca.astro`, `src/pages/privacidad.astro` y `src/pages/404.astro` (Create)
*   **Type / Scope**: Páginas estáticas de Astro
*   **Proposed Changes**: Implementar portada centrada en tarjeta destacada + recientes para aterrizaje desde TikTok, rutas estáticas `/articulos/<slug>/` con `BlogPosting` JSON-LD, archivos por categoría activa, página de búsqueda estática cargando Pagefind bajo demanda, páginas institucionales `/acerca/` y `/privacidad/` en español y página `404` localizada.

#### 23. `src/pages/og/[slug].png.ts`, `src/pages/og/default.png.ts` y `src/pages/rss.xml.ts` (Create)
*   **Type / Scope**: Endpoints estáticos de build
*   **Proposed Changes**: Emitir `dist/og/<slug>.png` para cada artículo publicado, `dist/og/default.png` para páginas generales y `dist/rss.xml` en español únicamente con artículos con `draft: false`.

#### 24. `src/content/articulos/2026-12-17-bienvenida-tendenciasia/index.mdx` y `hero.webp` (Create)
*   **Type / Scope**: Artículo semilla de verificación
*   **Proposed Changes**: Crear un primer artículo real de arranque que ejercite el esquema completo (`sources[]`, `authorTakeaway`, portada WebP, categoría válida y generación OG) para validar de extremo a extremo el build antes de publicar noticias reales.

#### 25. `.gemini/skills/tendenciasia-redactor/SKILL.md` y `.gemini/skills/tendenciasia-redactor/references/content_contract.md` (Create)
*   **Type / Scope**: Skill local de redacción asistida
*   **Proposed Changes**: Definir las instrucciones de redacción en español para Gemini, restringiendo su salida a carpetas `src/content/articulos/YYYY-MM-DD-<slug-ascii>/index.mdx` con `draft: true`, prohibiendo generación raster de imágenes y HTML crudo, permitiendo `<VegaChart />` solo bajo petición explícita del autor y enlazando al contrato de esquema sincronizado con `src/content.config.ts`.

#### 26. `scripts/verify.mjs` (Create)
*   **Type / Scope**: Puerta de verificación bloqueante (local y CI)
*   **Proposed Changes**: Ejecutar secuencialmente `astro check`, `astro build` + `pagefind --site dist`, comprobación de aislamiento de `draft: true` en HTML/OG/sitemap/RSS, auditoría de meta tags y dimensiones/peso de `dist/og/<slug>.png` (`1200×630`, `<500 KB`), auditoría de imágenes WebP (`<500 KB`, advertencia `>250 KB`), presupuesto de JS por artículo (`<50 KB` comprimido), conteo total de archivos en `dist/` (`<10,000`), prohibición de `<script>` no autorizado en el cuerpo del artículo y verificación de destinos de enlaces internos y `dist/_redirects`. Retornar código de salida distinto de cero con diagnóstico exacto ante cualquier incumplimiento.

#### 27. `tests/articles.test.ts`, `tests/vega.test.ts` y `tests/og.test.ts` (Create)
*   **Type / Scope**: Pruebas unitarias con Vitest
*   **Proposed Changes**: Cubrir la validación Zod (aceptación de frontmatter válido y rechazo de slugs con acentos, títulos >95 caracteres, categoría fuera del enum o `sources[]` vacío), helpers de artículos relacionados y categorías activas, compilación de Vega-Lite a SVG (incluyendo rechazo de `data.url` externa) y generación de PNG `1200×630` `<500 KB` con caracteres en español (`á, é, í, ó, ú, ñ`).

#### 28. `README.md` (Create)
*   **Type / Scope**: Documentación operativa del repositorio
*   **Proposed Changes**: Documentar instalación local (`.nvmrc`), bucle editorial de publicación (`draft: true` -> `npm run dev` -> `npm run verify` -> `draft: false` -> `git push`), configuración de Cloudflare Workers Builds (`NODE_VERSION`, comando `npm run verify`, redirección `www` -> apex `301`, `X-Robots-Tag: noindex` en vistas previas, alertas por correo), configuración de Umami Cloud Free y procedimiento de rollback (`wrangler rollback` o `git revert`).

### Verification Plan

*   **Compilation/Build**: `npm run check` (`astro check`) y `npm run build` (`astro build && npx pagefind --site dist`) deben finalizar con código `0` y sin advertencias de tipos.
*   **Unit Tests**: `npm test` (`vitest run`) validando el esquema Zod, lógica de artículos relacionados/categorías, compilador Vega-Lite (`tests/vega.test.ts`) y renderizador OG Satori+Resvg (`tests/og.test.ts`).
*   **Static Analysis & Pre-Publish Audit**: `npm run verify` (`node scripts/verify.mjs`) debe pasar todas las puertas bloqueantes (aislamiento de borradores, tarjetas OG `1200×630` <500 KB, imágenes WebP <500 KB, JS de artículo <50 KB comprimido, `<10,000` archivos en `dist/`, `lang="es"`, fuentes renderizadas y `_redirects` válidos).
*   **E2E / Smoke Verification (Local y Cloudflare)**:
    1. Revisión local con `npm run preview` en viewport móvil de `375px` y escritorio (modo claro y oscuro), confirmando ausencia de desplazamiento horizontal, legibilidad de `<VegaChart />`, funcionamiento de copiar enlace, búsqueda en `/buscar/` y 100% de textos en español.
    2. Prueba negativa creando un artículo temporal con `draft: true` y confirmando que `npm run verify` confirma su ausencia total en `dist/articulos/`, `dist/og/`, `dist/sitemap-index.xml` y `dist/rss.xml`.
    3. Validación tras el primer despliegue en Cloudflare Workers with Static Assets: redirección `301` de `www.tendenciasia.dev` a `https://tendenciasia.dev/`, redirección `302` de `/x/<slug>` y `/tt/<slug>` con registro de `utm_source` en Umami Cloud, inspección de tarjeta social con validador OpenGraph/X y verificación de cabeceras de seguridad (`_headers`).

--------------------------------------------------------------------------------

<!-- Provenance: Indicates initial structural drafting via EGM. -->

*Drafted with EGM*
