# TendenciasIA (tendenciasia.dev)

*   **Author:** Erick Daniel Martinez Martinez
*   **Status:** Proposed
*   **Date:** 2026-12-17

--------------------------------------------------------------------------------

## Overview

TendenciasIA (`tendenciasia.dev`) es una publicación personal en español dedicada a noticias, análisis y tendencias sobre inteligencia artificial, construida y operada por un único autor con cadencia irregular y un presupuesto fijo de \$0/mes en infraestructura (cubriendo solo la renovación anual del dominio). El sitio sirve como destino de lectura propio de formato largo para visitantes provenientes de campañas personales en X (Twitter) y TikTok.

La versión 1 cubre únicamente la publicación de artículos y noticias con un flujo de redacción y validación local (sin CMS ni servidor de edición): detectar un tema en X, redactar el texto con apoyo de una skill personalizada de Gemini en la computadora del autor, incorporar imágenes aportadas manualmente por el autor, añadir un gráfico declarativo de datos solo cuando el autor lo pida, validar la carpeta del artículo localmente y publicar mediante Git sin escribir HTML a mano. Los tutoriales técnicos paso a paso quedan diferidos para una versión posterior, pero la estructura de rutas y metadatos se define desde la v1 para evitar migraciones destructivas o enlaces rotos en redes sociales.

## The Problem

Las publicaciones cortas en X y los videos de TikTok tienen alcance inicial, pero no ofrecen espacio para explicar contexto técnico ni construyen un archivo propio bajo control del autor. Lanzar un sitio personal de artículos de IA operado por una sola persona presenta cuatro problemas:

1.  **Fricción operativa frente a cadencia irregular:** Maquetar HTML a mano frena la publicación, pero montar un sistema de gestión de contenido (CMS) dinámico con base de datos y editor visual en navegador (como Tiptap) obliga a mantener autenticación, APIs, respaldos y seguridad para un solo autor que publica de forma esporádica.
2.  **Riesgo de caída y costos inesperados ante picos sociales:** El tráfico desde X y TikTok llega en ráfagas breves. Una arquitectura dinámica en capas gratuitas con límites diarios de solicitudes o almacenamiento facturado por excedentes puede dejar el sitio fuera de servicio o generar cobros durante un pico de visitas.
3.  **Baja confianza y mala experiencia móvil en artículos asistidos por IA:** Los visitantes llegan desde navegadores internos móviles (WebViews de X y TikTok) con caché fría y poca tolerancia a cargas lentas o tarjetas sociales rotas. Además, textos generados por IA sin fuentes verificables o imágenes generadas con texto deformado reducen la credibilidad editorial y aumentan el riesgo de rechazo en futuras solicitudes de redes de anuncios (como AdSense).
4.  **Falta de atribución de campañas y rotura futura de enlaces:** Los enlaces publicados en X y TikTok no pueden editarse después. Sin una política de URLs pensada para añadir tutoriales más adelante y sin atribución básica de campañas, se pierden visitas desde enlaces ya publicados y no se puede saber qué red social atrae lectores.

La solución propuesta es una plataforma editorial propia estática sobre Cloudflare Workers with Static Assets, alimentada por archivos Markdown locales y validados antes de cada despliegue, separando el contenido del diseño visual y eliminando cualquier base de datos o backend en ejecución en la v1.

## Goals

*   **Costo operativo fijo de \$0/mes en infraestructura:** Alojar y servir `https://tendenciasia.dev` (con redirección `301` desde `www`) en Cloudflare sin requerir tarjeta de crédito ni exponerse a cobros por excedentes o cortes por cuota diaria ante picos de tráfico estático.
*   **Flujo editorial local sin escribir HTML a mano:** Permitir que el autor pase de un tema detectado en X a un artículo publicado mediante archivos Markdown locales estructurados, revisión en vista previa local y despliegue automático por Git, manteniendo compatibilidad total con edición manual sin depender de Gemini.
*   **Integridad verificada antes de producción:** Impedir automáticamente el despliegue de artículos con metadatos inválidos, borradores (`draft: true`) filtrados a producción, imágenes faltantes o fuera de presupuesto (archivo fuente >1.5 MB o salida WebP >500 KB), enlaces de fuentes (`sources[]`) ausentes o tarjetas sociales incompletas.
*   **Experiencia móvil ligera y localizada al español para tráfico de X y TikTok:** Entregar páginas de artículo con menos de 50 KB de JavaScript comprimido (`gzip`), interfaz íntegra en español (`<html lang="es">`, locale `es-MX`), tarjetas OpenGraph/X `1200×630` válidas y una portada centrada en artículos recientes sin indicadores de "último minuto" ni frecuencias diarias.
*   **Imágenes y gráficos legibles sin costo de APIs de imagen:** Optimizar en build las imágenes aportadas manualmente por el autor (WebP, objetivo <250 KB) y permitir gráficos declarativos de datos únicamente cuando el autor los solicite, manteniendo legibilidad en viewports desde `375 px`.
*   **Compatibilidad futura con tutoriales y anuncios:** Congelar rutas inmutables `/articulos/<slug>/` reservando `/tutoriales/<slug>/` para v2, exigir atribución de fuentes (`sources[]`) y dejar la base técnica SEO/legal (`/acerca/`, `/privacidad/`, `sitemap-index.xml`, `rss.xml`, `robots.txt`) lista sin incluir scripts de anuncios en v1.
*   **Medición gratuita de campañas X y TikTok:** Registrar rendimiento básico del sitio y atribuir visitas por canal de origen a \$0/mes sin cookies.

## Non-Goals

*   **Tutoriales técnicos paso a paso en v1:** Guías de instalación, verificación periódica de versiones de herramientas y series de tutoriales quedan fuera de alcance en esta versión.
*   **Base de datos en ejecución, renderizado en servidor (SSR) o CMS web:** No se implementará Cloudflare D1, renderizado en servidor, autenticación de administrador ni un editor visual en navegador (como Tiptap).
*   **Generación automática de imágenes raster con IA o APIs de IA en servidor:** El sitio no invocará modelos de IA desde servidor ni generará imágenes raster desde la skill local; las imágenes las aporta el autor.
*   **Búsqueda en el sitio y conmutador manual de tema en v1:** La búsqueda estática (Pagefind) queda diferida hasta superar 25–30 artículos, y el modo claro/oscuro se adapta únicamente a la preferencia del sistema (`prefers-color-scheme`) sin botón ni script de tema en cliente.
*   **Funciones comunitarias o multi-autor:** Sin cuentas de lectores, inicio de sesión, comentarios propios ni gestión de múltiples autores.
*   **Monetización activa con anuncios en v1:** No se integrará Google AdSense ni un gestor de consentimiento de cookies (CMP) en esta etapa.
*   **Almacenamiento externo de medios en Cloudflare R2 en v1:** Queda excluido mientras el repositorio y el build permanezcan por debajo de los umbrales definidos (`500 MB` en Git y `10,000` archivos en `dist/`), por requerir tarjeta de crédito y cobro automático por excedentes.

## Open Questions

Todas las preguntas arquitectónicas iniciales quedaron resueltas antes de redactar el plan técnico:

*   Gráficos declarativos bajo demanda: Vega-Lite compilado a SVG estático en tiempo de build mediante bloques cercados `vega-lite` en Markdown puro.
*   Tarjetas `og:image` (`1200×630`): generación automática en build con Satori + `@resvg/resvg-js`.
*   Sistema de estilos CSS: CSS nativo con variables de diseño (tokens) y estilos encapsulados por componente de Astro.
*   Catálogo cerrado de categorías v1: `noticias`, `modelos`, `herramientas`, `analisis`.
*   Configuración regional uniforme: español de México (`es-MX` para fechas y `og:locale="es_MX"`).

## Critical User Journeys (CUJs)

### CUJ 1: Publicación local de un artículo desde una tendencia en X

*   **Given:** El autor tiene clonado el repositorio local con el sitio y la skill de Gemini configurada, identificó un tema o hilo en X y cuenta con al menos una imagen de portada local.
*   **When:** El autor genera el borrador con la skill (en `index.md` con `draft: true`, `sources[]` y, solo si lo pidió, un bloque `vega-lite`), copia sus imágenes en la carpeta del artículo, revisa y edita el texto en local con `npm run dev` (donde el entorno de desarrollo muestra borradores), cambia a `draft: false`, ejecuta `npm run verify` y realiza `git push origin main`.
*   **Then:** La verificación local pasa sin errores, Cloudflare completa el build y publica los activos estáticos actualizados en `https://tendenciasia.dev/articulos/<slug>/`, la portada junto con `rss.xml` y `sitemap-index.xml` incluyen el nuevo artículo, y el sitio sigue operando a \$0/mes sin edición manual de HTML.

### CUJ 2: Lectura móvil desde un enlace compartido en X (Twitter)

*   **Given:** El autor comparte en X la URL directa del artículo con parámetros UTM (`https://tendenciasia.dev/articulos/<slug>/?utm_source=x&utm_medium=social`) o el enlace corto `/x/<slug>`.
*   **When:** Un usuario ve la tarjeta con imagen `1200×630`, título y descripción en X y toca el enlace desde la aplicación móvil (abriendo el navegador interno de X con caché fría).
*   **Then:** La página carga con HTML estático (<50 KB de JS comprimido), imágenes WebP adaptadas al viewport móvil, interfaz íntegra en español (`es-MX`), fecha de publicación, enlaces de fuentes originales clicables y, al final del artículo, enlaces a 2–3 artículos relacionados, perfiles sociales del autor y acción para compartir o copiar el enlace.

### CUJ 3: Aterrizaje desde TikTok vía enlace en biografía

*   **Given:** Un espectador ve un video de TikTok sobre un tema reciente de IA y entra al enlace de la biografía (`https://tendenciasia.dev/tt` o `/tt/<slug>`).
*   **When:** La redirección carga la portada (o el artículo directo) en el navegador interno móvil de TikTok.
*   **Then:** La portada muestra los artículos recientes en tarjetas en la parte superior, el usuario accede al artículo completo sin registro ni ventanas emergentes y Umami Cloud registra `utm_source=tiktok` cuando el navegador conserva los parámetros UTM tras la redirección `/tt` o `/tt/<slug>`.

### CUJ 4: Bloqueo automático de errores y aislamiento de borradores antes de producción

*   **Given:** El repositorio contiene (a) un borrador en curso válido con `draft: true`, o (b) un artículo con YAML inválido, protocolo no `http(s)` en `sources[]`, ausencia de `sources[]`, imagen inexistente o fuera de límite (archivo fuente >1.5 MB o salida WebP >500 KB) o bloque `vega-lite` mal formado.
*   **When:** El autor ejecuta `npm run verify` localmente o Cloudflare ejecuta el build en CI.
*   **Then:** En el caso (a), `astro build` excluye el borrador de `dist/` sin fallar el build y `scripts/audit-dist.mjs` confirma que el slug con `draft: true` no aparece en `dist/articulos/`, `dist/og/`, `dist/sitemap-*.xml`, `dist/rss.xml`, `dist/index.html` ni `dist/categorias/` (fallando únicamente si se filtra a `dist/`). En el caso (b), el proceso falla con código de salida distinto de cero indicando archivo, regla incumplida y valor detectado, manteniendo intacta la versión previa en producción.

## Technical Plan (Architecture)

### 1. Arquitectura general y flujo de publicación

El sitio se compila de forma estática con **Astro** (`output: 'static'`) sin base de datos en ejecución, sin SSR y sin un script de Worker que intercepte peticiones. Todo el procesamiento —validación de esquemas, optimización de imágenes a WebP, compilación de bloques `vega-lite` a SVG estático y generación de tarjetas PNG `1200×630` con Satori y `@resvg/resvg-js`— ocurre en tiempo de build.

```text
[Computadora local del autor]
  1. Tema en X + Imágenes aportadas manualmente
  2. Skill local (.gemini/skills/tendenciasia-redactor/SKILL.md)
        |  emite index.md (draft: true) + bloque opcional ```vega-lite
        v
  3. src/content/articulos/YYYY-MM-DD-<slug-ascii>/
        |-- index.md
        |-- hero.(jpg|png|webp)
        `-- (otras imágenes locales opcionales)
        |
  4. Revisión local (`npm run dev`, muestra borradores)
     -> cambiar a `draft: false` -> `npm run verify` -> `git push origin main`
        v
[GitHub] ---> [Cloudflare Workers Builds (Node fijado en .nvmrc)]
                 |-- npm run check (astro check: TypeScript + Zod)
                 |-- npm test (vitest run: esquema, Vega-Lite, OG, helpers)
                 |-- npm run build (astro build):
                 |     * HTML estático + CSS nativo + JSON-LD + RSS + Sitemap
                 |     * Sharp -> WebP responsivo [640, 1200]
                 |     * Remark + Vega-Lite -> SVG estático (0 KB JS)
                 |     * Satori + @resvg/resvg-js -> /og/<slug>.png (1200x630)
                 `-- node scripts/audit-dist.mjs (auditoría bloqueante)
                       |
                       v
[Cloudflare Workers with Static Assets (./dist, sin Worker JS)]
   * Solicitudes y ancho de banda ilimitados a $0/mes
   * Cabeceras de seguridad (public/_headers) y redirecciones (public/_redirects)
   * Apex canónico: https://tendenciasia.dev (www -> 301 apex vía Cloudflare Rules)
                       |
        +--------------+--------------+
        v                             v
[WebViews móviles X / TikTok]   [Analítica $0/mes sin cookies]
  * <50 KB JS gzip en artículos   * Cloudflare Web Analytics (Core Web Vitals)
  * Tarjetas OG PNG 1200x630      * Umami Cloud Free (atribución UTM)
```

### 2. Contrato de contenido y topología de URLs

#### Mapa completo de rutas v1

| Ruta | Propósito | Política SEO / Caché |
| --- | --- | --- |
| `/` | Portada con artículo destacado y cuadrícula reciente (destino principal desde TikTok) | Indexable; `canonical` absoluto |
| `/articulos/<slug>/` | Página de artículo publicado (`draft: false`); slug inmutable ASCII kebab-case | Indexable; `canonical` limpio sin UTM; `BlogPosting` JSON-LD |
| `/categorias/<categoria>/` | Archivo por categoría activa (generado solo si tiene ≥1 artículo publicado) | Indexable; oculta en menú si `count === 0` |
| `/acerca/` y `/privacidad/` | Páginas institucionales (perfil editorial y declaración sin cookies de analítica) | Indexable; base de confianza para futuros anuncios |
| `/rss.xml` y `/sitemap-index.xml` | Sindicación en español y mapa del sitio (`@astrojs/sitemap` emite `sitemap-0.xml`) | Solo artículos con `draft: false`; excluye `/404/` |
| `/og/<slug>.png` y `/og/default.png` | Tarjetas sociales PNG `1200×630` generadas en build | TTL revalidable (`max-age=3600, stale-while-revalidate=86400`) |
| `/404.html` | Página de error en español servida por Cloudflare Static Assets | Excluida de sitemap |
| `/tt`, `/tt/:slug`, `/x/:slug` | Atajos paramétricos `302` hacia portada/artículo con parámetros UTM en `public/_redirects` | Permitidos en `robots.txt` (para rastreadores sociales); excluidos de sitemap |
| `/tutoriales/<slug>/` | **Reservada para v2** (colección futura `src/content/tutoriales/`) | Sin publicar en v1 |

#### Carpeta autocontenida y fuente única de `slug`
*   Cada artículo se guarda como carpeta autocontenida en `src/content/articulos/YYYY-MM-DD-<slug-ascii>/index.md`, con las imágenes referenciadas mediante rutas relativas en esa misma carpeta.
*   El `slug` no se declara en el frontmatter (evitando colisión con el campo reservado `slug` de Astro 5 y eliminando la doble fuente de verdad). El cargador de colección deriva el identificador canónico directamente del sufijo `<slug-ascii>` del nombre de carpeta, validando el patrón `YYYY-MM-DD-<slug-ascii>` en ASCII kebab-case y bloqueando cualquier slug duplicado entre carpetas con fechas distintas.
*   El esquema base extensible compartido (reutilizable por `tutoriales` en v2) valida: `title` (10–95 caracteres, acotando a 3 líneas en Satori), `description` (40–160 caracteres), `pubDate` (ISO 8601), `updatedDate` (opcional), `category` (enum cerrado: `noticias`, `modelos`, `herramientas`, `analisis`), `tags` (1–5 cadenas kebab-case), `heroImage` (imagen local validada), `heroImageAlt` (10–180 caracteres, redactado en español), `authorTakeaway` (40–400 caracteres, valoración revisada por el autor), `sources` (arreglo no vacío de `{ label, url }` restringido a protocolos `http:`/`https:`) y `draft` (booleano, predeterminado `true`).

### 3. Pipelines de renderizado, medios y gráficos en build

*   **Markdown puro seguro (sin MDX en v1):** Todos los artículos v1 usan Markdown puro (`index.md`) con HTML crudo desactivado a nivel de compilador (`remarkRehype.allowDangerousHtml: false`), eliminando la ejecución de expresiones JSX/JS y bloqueando `<script>`, `<iframe>` o `<svg>` embebidos sin necesidad de un validador AST personalizado. Los bloques de énfasis editorial usan citas Markdown estándar (`>`). Si v2 requiere componentes interactivos en tutoriales, `@astrojs/mdx` puede añadirse de forma aislada sobre la colección `tutoriales`.
*   **Imágenes aportadas por el autor (Sharp -> WebP):** El autor deposita las imágenes en la carpeta del artículo. En build, Astro/Sharp genera salidas WebP responsivas acotadas a dos anchos (`640 px` y `1200 px`, controlando el crecimiento del número de archivos frente al límite de `20,000` de Cloudflare), con `width`/`height` explícitos para evitar desplazamientos de diseño (CLS). Las imágenes insertadas en el cuerpo Markdown también pasan por la optimización nativa de imágenes locales de Astro. La auditoría bloquea archivos fuente >`1.5 MB` (aviso >`500 KB`) y salidas WebP >`500 KB` (aviso >`250 KB`).
*   **Gráficos declarativos bajo demanda (Vega-Lite -> SVG estático):** Solo cuando el autor solicita un gráfico, se inserta un bloque cercado ```` ```vega-lite ```` con un objeto JSON declarativo (`title`, `caption`, `alt` y especificación Vega-Lite). Un plugin `remark` en build analiza el JSON sin evaluar código, compila de forma asíncrona con Vega-Lite/Vega en modo sin DOM (`renderer: 'none'`) sobre un ancho numérico fijo (`560 px`, `viewBox` escalable para viewports desde `375 px`) y un cargador de Vega personalizado que rechaza cualquier petición HTTP o lectura de disco. El SVG resultante se envuelve en `<figure class="vega-chart">` con fondo claro fijo para garantizar contraste en modo claro y oscuro, con 0 KB de JavaScript en cliente.
*   **Tarjetas sociales `og:image` (`1200×630`):** Un endpoint estático genera en build un PNG `1200×630` (<`500 KB`) por cada artículo publicado (y una tarjeta por defecto para páginas generales) usando Satori (objetos VNode planos sin React/JSX), `@resvg/resvg-js` y tipografías `.woff` empaquetadas localmente desde `@fontsource/plus-jakarta-sans` (sin descargas de red en build). Para incrustar la miniatura de portada, el endpoint resuelve el archivo físico original desde el directorio del artículo en disco (sin depender de `ImageMetadata.src`) y lo redimensiona con Sharp. Cada página emite URLs HTTPS absolutas para `canonical`, OpenGraph (`og:locale="es_MX"`), `twitter:card="summary_large_image"` y JSON-LD (`BlogPosting`).

### 4. Sistema visual CSS nativo y experiencia móvil (X / TikTok)

*   **CSS nativo sin framework externo:** Tres hojas de estilo (tokens de diseño, base accesible y tipografía editorial) más estilos encapsulados por componente de Astro. El tema claro/oscuro sigue exclusivamente la preferencia del sistema (`color-scheme: light dark` y `@media (prefers-color-scheme: dark)`), logrando 0 KB de JS y cero parpadeo sin comprometer la política CSP.
*   **Adaptación a tráfico social y cadencia irregular:** La portada prioriza el último artículo destacado y una cuadrícula reciente para visitantes del enlace en biografía de TikTok. La navegación superior oculta categorías con 0 artículos publicados. Cada artículo cierra con bloque de enlaces de fuentes (`sources[]`), 2–3 artículos relacionados precalculados en build, perfiles de X/TikTok del autor, botón de compartir/copiar enlace (<`1.5 KB` JS) y acceso a `/rss.xml`. Todo el sitio usa español de México (`es-MX`) sin cadenas residuales en inglés.

### 5. Frontera de la skill local de Gemini

*   Versionada en el repositorio en `.gemini/skills/tendenciasia-redactor/SKILL.md` y cargada localmente por el entorno de agente del autor (Antigravity o Gemini CLI). El autor la invoca entregando el enlace o texto del hilo de X, las rutas locales de sus imágenes y, solo si desea un gráfico, los datos para incluirlo.
*   **Fuente única de verdad:** `SKILL.md` instruye al agente a leer directamente el esquema en `src/lib/content-schema.ts` y el catálogo en `src/data/site.ts`, sin mantener copias manuales del contrato que puedan desincronizarse.
*   **Restricciones estrictas:** La skill crea únicamente carpetas `src/content/articulos/YYYY-MM-DD-<slug-ascii>/index.md` con `draft: true`, no genera imágenes raster, no escribe HTML/CSS de plantilla, solo añade bloques ```` ```vega-lite ```` ante petición explícita del autor y nunca cambia `draft` a `false` ni ejecuta `git push`.

### 6. Orquestación de verificación y despliegue en Cloudflare

*   **Puerta bloqueante compuesta (`npm run verify`):** Se compone desde `package.json` limpiando `dist/`, ejecutando verificación de tipos/esquema (`npm run check`), pruebas unitarias (`npm test`), compilación estática (`npm run build`) y la auditoría determinista `scripts/audit-dist.mjs` sobre pesos de imágenes fuente y WebP, aislamiento de `draft: true`, validez de tarjetas OG `1200×630`, meta tags obligatorios, presupuesto `<50 KB` de JS comprimido (`gzip`), presencia de páginas base y conteo de archivos en `dist/`.
*   **Despliegue en Cloudflare Workers with Static Assets:** Configuración `wrangler.jsonc` apuntando a `./dist` sin campo `main` (0 invocaciones de Worker) y con `workers_dev: false` en producción. La redirección canónica `301` de `www.tendenciasia.dev/*` hacia `https://tendenciasia.dev/$1` se configura en Cloudflare Rules apoyada por un registro DNS proxied (`AAAA 100::`) para `www`.
*   **Redirecciones y cabeceras estáticas:** `public/_redirects` aloja redirecciones `301` manuales en la parte superior y las 3 reglas paramétricas `302` debajo (`/tt`, `/tt/:slug`, `/x/:slug`). Para publicaciones en X donde la longitud de enlace no importe, se recomienda compartir directamente la URL canónica con `?utm_source=x&utm_medium=social` para evitar un salto `302` adicional tras `t.co`. `public/_headers` aplica HSTS, `nosniff`, `Referrer-Policy`, `Permissions-Policy` explícita, CSP estricta con los orígenes exactos de analítica y `style-src 'self' 'unsafe-inline'` para Shiki, `X-Robots-Tag: noindex` sobre `https://*.workers.dev/*` para vistas previas, caché `immutable` únicamente sobre `/_astro/*` y TTL revalidable sobre `/og/*`.
*   **Analítica sin cookies (\$0/mes):** Combina **Cloudflare Web Analytics** (Core Web Vitals y tráfico agregado sin tope mensual) con **Umami Cloud Free** (captura de `utm_source` y `utm_medium`, habilitado solo en producción mediante variable pública), más alertas por correo ante fallos de build y un monitor HTTP gratuito externo (por ejemplo, UptimeRobot o Better Stack) sobre `/` y `/rss.xml`.

## Alternatives Considered

### Alternative A: CMS propio con Cloudflare D1 + Workers SSR + editor Tiptap

*   **Pros:** Permite editar y publicar artículos directamente desde un panel en el navegador sin ejecutar builds ni depender de Git local.
*   **Cons:** Duplica la fuente de verdad frente al flujo de redacción local, exige construir autenticación de administrador, APIs CRUD, sanitización contra XSS y respaldos, y expone el sitio al límite gratuito de `100,000` solicitudes/día de Cloudflare Workers y `5` millones de filas leídas/día de D1, provocando caídas durante picos de X o TikTok.
*   **Reason for Rejection:** Descartada por incompatibilidad con el flujo de redacción local, incremento de superficie de ataque y carga de mantenimiento para un solo autor, y riesgo de agotamiento de cuota diaria durante picos virales.

### Alternative B: Plataforma de publicación gestionada con dominio propio (ej. Hashnode)

*   **Pros:** Cero mantenimiento de código, SEO y tarjetas sociales integradas por defecto y alojamiento gratuito con dominio personalizado.
*   **Cons:** Impide controlar libremente el diseño CSS, los bloques de gráficos declarativos Vega-Lite compilados en build, la estructura de rutas `/articulos/` y `/tutoriales/` y la futura integración directa de scripts o layouts propios.
*   **Reason for Rejection:** Descartada por incumplir el requisito de alcance de construir y controlar una plataforma editorial propia con flexibilidad total sobre diseño, gráficos declarativos y evolución a tutoriales en v2.

### Alternative C: Hugo como generador estático en lugar de Astro

*   **Pros:** Binario único sin árbol de dependencias Node (`node_modules`), tiempos de compilación mínimos y menor riesgo de incompatibilidad por desactualización de paquetes tras meses sin publicar.
*   **Cons:** Carece de validación tipada de esquemas tipo Zod integrada con TypeScript, requiere pipelines externos para compilar Vega-Lite y tarjetas OG con Satori en el mismo proceso y ofrece menor integración con componentes si v2 añade tutoriales interactivos.
*   **Reason for Rejection:** Descartada frente a Astro (`output: 'static'`) porque Astro unifica validación Zod, pipeline de imágenes Sharp, plugins remark para Vega-Lite, endpoints OG con Satori y futura extensibilidad a tutoriales manteniendo 0 KB de JS obligatorio en lectura, mientras la desactualización de Node se mitiga con `.nvmrc` y `package-lock.json`.

### Alternative D: Generación automática de imágenes raster y gráficos con modelos de imagen IA

*   **Pros:** Evita preparar imágenes manualmente para cada artículo.
*   **Cons:** Los modelos generadores de imagen raster suelen deformar texto en español e inventar cifras en gráficos de datos, dependen de cuotas gratuitas cambiantes o costos por imagen y producen PNGs pesados (`1.5–5 MB`) que degradan la carga móvil.
*   **Reason for Rejection:** Descartada por riesgo de costos/cuotas de APIs de imagen y por pérdida de precisión tipográfica y numérica; el autor aporta las imágenes manualmente y los gráficos bajo demanda se compilan en formato vectorial determinista con Vega-Lite.

### Alternative E: Panel web privado en `tendenciasia.dev` llamando a APIs de Gemini en servidor

*   **Pros:** Permite redactar artículos desde cualquier navegador o teléfono sin usar la computadora local.
*   **Cons:** Requiere backend protegido con autenticación, gestión de llaves privadas en producción y exposición a costos o límites de cuota de APIs de IA en servidor.
*   **Reason for Rejection:** Descartada por introducir costos de API en servidor, manejo de credenciales en producción y backend innecesario frente al flujo de redacción local.

### Alternative F: Almacenamiento de imágenes en Cloudflare R2 desde v1

*   **Pros:** Evita guardar binarios de imagen en Git y ofrece `10 GB` y `10` millones de lecturas gratuitas mensuales sin costo de egreso.
*   **Cons:** Exige registrar una tarjeta de crédito y cobra excedentes automáticamente sin corte duro; una imagen viral o enlazada externamente sin caché estricta podría generar cargos.
*   **Reason for Rejection:** Descartada para v1 por incumplir la restricción estricta de \$0/mes sin tarjeta ni riesgo de cobro. Las imágenes comprimidas a WebP (<`250 KB`) cubren cientos de artículos antes de alcanzar los umbrales de `500 MB` en Git o `10,000` archivos en `dist/`.

### Alternative G: Incluir tutoriales de instalación y uso en la versión 1

*   **Pros:** Amplía el tipo de contenido desde el lanzamiento inicial con guías prácticas paso a paso.
*   **Cons:** Las herramientas de IA cambian flags, instaladores y flujos en semanas, introduciendo una alta carga de verificación y actualización que bloquea lanzar la plataforma base con un solo autor.
*   **Reason for Rejection:** Descartada para v1 por deuda de mantenimiento desproporcionada al arranque; se reservan `/tutoriales/<slug>/` y el esquema base extensible para incorporarlos en v2 sin romper enlaces.

### Alternative H: Componentes Astro propios en SVG o Mermaid en build para gráficos (y MDX en v1)

*   **Pros:** Los componentes propios eliminan dependencias externas de gráficos; Mermaid cubre diagramas de flujo con texto compacto; MDX permite incrustar componentes JSX en artículos.
*   **Cons:** Los componentes propios limitan las visualizaciones a las programadas manualmente; Mermaid en build suele requerir un navegador sin interfaz gráfica (Chromium/Playwright) y ofrece menor control numérico en español a `375 px`; y MDX en v1 añade superficie de inyección JSX/JS sin justificación cuando los artículos solo necesitan bloques declarativos de datos.
*   **Reason for Rejection:** Descartadas en favor de Markdown puro (`index.md`) con bloques cercados `vega-lite` compilados a SVG estático en build, cubriendo múltiples tipos de gráficos de datos con 0 KB de JS en cliente, sin navegador headless y sin superficie JSX en v1.

### Alternative I: Recorte automático de `heroImage` con Sharp (con o sin `ogImage` manual)

*   **Pros:** Cero dependencias adicionales y builds más rápidos reutilizando `sharp` de Astro.
*   **Cons:** Recorta partes relevantes cuando la portada aportada por el autor es cuadrada o vertical y no imprime título, categoría ni marca `tendenciasia.dev` en la tarjeta social, dificultando el reconocimiento visual en feeds de X y mensajería.
*   **Reason for Rejection:** Descartada porque el canal principal de adquisición depende de tarjetas editoriales uniformes y legibles (`1200×630`) independientemente de la proporción de la imagen aportada por el autor; ese requisito se satisface con Satori y `@resvg/resvg-js`.

### Alternative J: Tailwind CSS v4 + `@tailwindcss/typography`

*   **Pros:** Acelera iteraciones de diseño mediante clases de utilidad y ofrece estilos tipográficos preconstruidos con `prose`.
*   **Cons:** Añade dependencias acopladas al ciclo de versiones de Vite/Tailwind y aumenta el riesgo de roturas de build tras meses sin publicar, además de acoplar el marcado HTML a listas de clases de utilidad.
*   **Reason for Rejection:** Descartada en favor de CSS nativo con variables de diseño y estilos encapsulados por componente de Astro para reducir dependencias externas y mantener control directo del diseño editorial a largo plazo.

## Risks & Mitigations

| Riesgo / Límite | Impacto | Mitigación en diseño |
| --- | --- | --- |
| Pérdida de parámetros UTM o cabecera `Referer` en WebViews de X/TikTok (o al abrir el navegador externo del sistema) | Visitas clasificadas como tráfico directo en Umami Cloud | Usar rutas cortas `/tt` y `/tt/:slug` con query UTM explícita; asumir la pérdida residual tras cambio de navegador como límite documentado mientras Cloudflare Web Analytics conserva el conteo total |
| Techo mensual de Umami Cloud Free (`100,000` eventos/mes, `1` sitio, `6` meses de retención) | Pausa en recolección de atribución UTM durante un pico viral extremo y borrado histórico >6 meses | Degradación aceptada: la disponibilidad del sitio no se afecta y Cloudflare Web Analytics sigue registrando tráfico agregado y Core Web Vitals sin tope mensual |
| Incompatibilidad de binarios nativos (`@resvg/resvg-js` o `sharp`) entre máquina local y Linux x64 de Cloudflare | Fallo del despliegue remoto tras cambios de dependencias o meses sin publicar | Fijar Node en `.nvmrc` + `NODE_VERSION`, validar `npm ci` en Linux x64 antes del cierre de v1, y mantener `@resvg/resvg-wasm` como plan de contingencia si el binario nativo fallara en Workers Builds |
| Especificación `vega-lite` mal formada o con etiquetas largas en español recortadas sin `canvas` en Node | Fallo de build o gráficos apretados en pantallas de `375 px` | Bloquear compilación con diagnóstico exacto si el JSON es inválido, fijar ancho numérico `560 px` con `autosize` y `padding`, probar etiquetas largas en `tests/vega.test.ts` y revisar visualmente a `375 px` |
| Crecimiento lineal `O(N)` del tiempo de build (Sharp + Satori + Vega-Lite) y del tamaño del repo Git | Acercamiento al timeout de `20 min` de Cloudflare o al umbral de `500 MB` en Git | Bloquear imágenes fuente >`1.5 MB` en `audit-dist.mjs`, acotar variantes WebP a `[640, 1200]`, y definir umbrales de evolución: >`5 min` de build o >`200` artículos para caché incremental OG; >`500 MB` en Git o >`10,000` archivos en `dist/` para evaluar R2 |
| Latencia de publicación (~1–2 min) y correcciones urgentes desde teléfono móvil | Imposibilidad de editar desde un panel CMS integrado | Aceptado por diseño: ediciones urgentes desde celular se realizan mediante la interfaz web/móvil de GitHub sobre `index.md`, disparando validación y despliegue automático |

## Non-Functional Requirements

### Seguridad y privacidad
*   Compilación segura en Markdown puro (`remarkRehype.allowDangerousHtml: false`), restricción de `sources[].url` a `http:`/`https:`, y cabeceras HTTP en `public/_headers` (detalladas en Fase 4).
*   Cero cookies, cero cuentas de usuario y cero llaves privadas en el repositorio (`.gitignore` excluye `.env*`); autenticación de dos factores (2FA) obligatoria en GitHub y Cloudflare.
*   Si en el futuro se activa Google AdSense u otra red basada en cookies, será requisito previo integrar un gestor de consentimiento (CMP) para lectores de España y la Unión Europea conforme a RGPD/ePrivacy.

### Límites gratuitos de Cloudflare, servicios externos y umbrales operativos

| Recurso / Servicio | Límite gratuito | Control en diseño |
| --- | --- | --- |
| Cloudflare Static Assets — Solicitudes y ancho de banda | Ilimitados (sin Worker interceptando) | `wrangler.jsonc` sin campo `main`; `0` consumo de la cuota de `100,000` invocaciones/día de Workers |
| Cloudflare Static Assets — Archivos por despliegue | `20,000` archivos máx. | Variantes WebP `[640, 1200]`; aviso automático en `10,000` archivos y bloqueo en `18,000` dentro de `audit-dist.mjs` |
| Cloudflare Static Assets — Tamaño máximo por archivo | `25 MiB` | Imágenes fuente bloqueadas en `>1.5 MB`; WebP y OG PNG bloqueados en `>500 KB` |
| Cloudflare Static Assets — `_redirects` | `2,000` estáticas / `100` dinámicas | Solo `3` reglas paramétricas debajo de las `301` manuales en `public/_redirects` |
| Cloudflare Workers Builds | `3,000` min/mes, `1` build concurrente, `20 min` timeout | Build estático con tipografías locales y sin descargas de red en Satori/Vega |
| Umami Cloud Free (Plan Hobby) | `100,000` eventos/mes, `1` sitio, `6` meses de retención | Complementado por Cloudflare Web Analytics para métricas agregadas durante picos |
| Repositorio Git local/remoto | Umbral operativo propio: `500 MB` | Bloqueo de imágenes fuente `>1.5 MB`; reevaluar R2 solo al cruzar `500 MB` o `10,000` archivos en `dist/` |

### Despliegue, rollback y operabilidad
*   Cloudflare Workers Builds ejecuta `npm run verify` antes de promover a producción; cualquier fallo mantiene activa la versión anterior.
*   Restauración sin recompilación mediante Cloudflare Workers Versions (`npx wrangler rollback` o panel web de Cloudflare) o `git revert` sobre `main`.
*   Estabilidad tras meses sin publicar: versión exacta de Node fijada en `.nvmrc` y `NODE_VERSION`, dependencias bloqueadas en `package-lock.json`, alertas por correo ante fallos de build y monitor HTTP gratuito externo sobre `/` y `/rss.xml`.

## Additional Resources

*   [concepts_brief.md](../../concepts_brief.md): Síntesis inicial de requisitos, decisiones arquitectónicas y análisis de alternativas.
*   [Astro Content Layer API](https://docs.astro.build/en/guides/content-collections/)
*   [Cloudflare Workers Static Assets & Limits](https://developers.cloudflare.com/workers/static-assets/)
*   [Vega-Lite Documentation](https://vega.github.io/vega-lite/)
*   [Satori & `@resvg/resvg-js`](https://github.com/vercel/satori)
*   [Umami Cloud Pricing & Limits](https://umami.is/pricing)

## Future Improvements

*   **Tutoriales técnicos (v2):** Nueva colección `src/content/tutoriales/` bajo `/tutoriales/<slug>/` extendiendo el esquema base con `series`, `order`, `prerequisites` y `lastVerified`, añadiendo `@astrojs/mdx` solo si se requieren componentes interactivos.
*   **Búsqueda estática en el sitio:** Incorporar Pagefind (con página `/buscar/`, etiquetas traducidas al español, `data-pagefind-body` y regla CSP `/buscar/*` con `'wasm-unsafe-eval'`) una vez superados `25–30` artículos publicados.
*   **Monetización opcional con anuncios:** Activación futura mediante configuración global con `public/ads.txt`, contenedores con altura fija (`min-height`) para evitar CLS y un CMP para visitantes de la UE/España.
*   **Retención por boletín externo:** Formulario HTML estático conectado a un proveedor gratuito externo de boletín sin introducir base de datos ni cuentas propias.
*   **Migración de medios a Cloudflare R2 y caché incremental de builds:** Evaluar R2 con caché estricta en el borde solo si el repositorio supera `500 MB` o `dist/` supera `10,000` archivos, y caché incremental de OG/Sharp si el build supera `5` minutos o `200` artículos.

--------------------------------------------------------------------------------

## Detailed Implementation Plan

La implementación en la raíz del repositorio se divide en **4 fases incrementales**. Cada fase deja el repositorio compilable y finaliza con un punto de control verificable antes de iniciar la siguiente.

### Fase 1: Base del proyecto, configuración y contrato de contenido

*Punto de control al cerrar la Fase 1:* `npm run check` (`astro check`) finaliza con código `0` sin errores ni advertencias.

#### 1. `.gitignore` (Create)
*   **Type / Scope:** Configuración Git.
*   **Proposed Changes:** Excluir `node_modules/`, `dist/`, `.astro/`, `.wrangler/`, `.env`, `.env.*` (conservando `.env.example`), `.DS_Store`, `Thumbs.db` y `.cache/`.

#### 2. `.nvmrc` (Create)
*   **Type / Scope:** Configuración de entorno Node.
*   **Proposed Changes:** Fijar la versión exacta de Node LTS `22.14.0`, coincidente con la variable `NODE_VERSION` en Cloudflare Workers Builds.

#### 3. `package.json` y `package-lock.json` (Create)
*   **Type / Scope:** Manifiesto de proyecto, scripts y bloqueo de versiones.
*   **Proposed Changes:**
    *   Scripts: `dev` (`astro dev`), `clean` (`node -e "import('node:fs').then(fs => fs.rmSync('dist', { recursive: true, force: true }))"`), `check` (`astro check`), `test` (`vitest run`), `build` (`astro build`), `preview` (`astro preview`) y `verify` (`npm run clean && npm run check && npm test && npm run build && node scripts/audit-dist.mjs`).
    *   `dependencies`: `astro@^5`, `@astrojs/sitemap@^3`, `@astrojs/rss@^4`, `sharp`, `vega`, `vega-lite`, `satori`, `@resvg/resvg-js`, `@fontsource/plus-jakarta-sans`, `unist-util-visit`, `hast-util-from-html`, `yaml`.
    *   `devDependencies`: `@astrojs/check`, `typescript@^5`, `vitest@^3`, `wrangler@^4`.
    *   Generar `package-lock.json` bloqueado mediante `npm install` (verificando resolución en Linux x64 con `npm ci`).

#### 4. `tsconfig.json` y `src/env.d.ts` (Create)
*   **Type / Scope:** Configuración TypeScript y tipado de entorno.
*   **Proposed Changes:** `tsconfig.json` extiende `astro/tsconfigs/strict` y define alias `@components/*`, `@layouts/*`, `@styles/*`, `@lib/*` y `@data/*` para evitar rutas relativas anidadas. `src/env.d.ts` declara `ImportMetaEnv` con las variables públicas opcionales `PUBLIC_UMAMI_WEBSITE_ID`, `PUBLIC_UMAMI_SCRIPT_URL`, `PUBLIC_X_URL` y `PUBLIC_TIKTOK_URL`.

#### 5. `vitest.config.ts` (Create)
*   **Type / Scope:** Configuración de pruebas unitarias.
*   **Proposed Changes:** Exportar `getViteConfig()` importado desde `astro/config` para que `vitest run` resuelva los alias `@*` definidos en `tsconfig.json` y el entorno de módulos de Astro.

#### 6. `astro.config.ts` (Create)
*   **Type / Scope:** Configuración tipada de Astro.
*   **Proposed Changes:** Fijar `site: 'https://tendenciasia.dev'`, `output: 'static'` y `trailingSlash: 'always'`. Registrar `@astrojs/sitemap` con `filter: (page) => !page.endsWith('/404/')`. Configurar `markdown`: `remarkRehype: { allowDangerousHtml: false }`, `remarkPlugins: [remarkVegaLite]` (importado por ruta relativa `./src/lib/remark-vega-lite.ts`) y `shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' } }`. Sin `@astrojs/mdx` ni adaptador SSR.

#### 7. `wrangler.jsonc` (Create)
*   **Type / Scope:** Configuración de despliegue en Cloudflare Workers with Static Assets.
*   **Proposed Changes:** Fijar `name: "tendenciasia"`, `compatibility_date: "2026-12-17"`, `workers_dev: false`, y `assets: { directory: "./dist", html_handling: "auto-trailing-slash", not_found_handling: "404-page" }`. Omitir el campo `main` para servir únicamente activos estáticos sin invocaciones de Worker.

#### 8. `.env.example` (Create)
*   **Type / Scope:** Plantilla de variables públicas.
*   **Proposed Changes:** Documentar `PUBLIC_UMAMI_WEBSITE_ID`, `PUBLIC_UMAMI_SCRIPT_URL`, `PUBLIC_X_URL` y `PUBLIC_TIKTOK_URL` sin valores secretos.

#### 9. `src/data/site.ts` (Create)
*   **Type / Scope:** Constantes globales y catálogo de categorías.
*   **Proposed Changes:** Exportar título (`TendenciasIA`), descripción base en español, autor (`Erick Daniel Martinez Martinez`), dominio canónico (`https://tendenciasia.dev`), locale (`es-MX` y `ogLocale: 'es_MX'`), enlaces sociales leyendo de `import.meta.env` (devolviendo `undefined` si no están definidos para omitir el enlace en la interfaz) y diccionario tipado de las 4 categorías cerradas:
    *   `noticias`: etiqueta `"Noticias"`, descripción `"Novedades y anuncios recientes sobre inteligencia artificial."`
    *   `modelos`: etiqueta `"Modelos"`, descripción `"Lanzamientos, comparativas y capacidades de nuevos modelos de IA."`
    *   `herramientas`: etiqueta `"Herramientas"`, descripción `"Aplicaciones, utilidades y flujos prácticos alrededor de la IA."`
    *   `analisis`: etiqueta `"Análisis"`, descripción `"Contexto técnico y lectura en profundidad sobre tendencias de IA."`

#### 10. `src/lib/content-schema.ts` (Create)
*   **Type / Scope:** Esquema Zod puro desacoplado de `astro:content`.
*   **Proposed Changes:** Exportar `FOLDER_SLUG_REGEX = /^\d{4}-\d{2}-\d{2}-([a-z0-9]+(?:-[a-z0-9]+)*)$/`, `CATEGORY_VALUES = ['noticias', 'modelos', 'herramientas', 'analisis'] as const`, `extractSlugFromEntryPath(entryPath)` (extrae y valida `<slug-ascii>` lanzando error descriptivo si la carpeta no cumple `YYYY-MM-DD-<slug-ascii>/index.md`) y `createBaseContentSchema(imageSchema)` usando `z` de `astro/zod` con los campos `title` (10–95), `description` (40–160), `pubDate` (`z.coerce.date()`), `updatedDate` (`z.coerce.date().optional()`), `category` (`z.enum(CATEGORY_VALUES)`), `tags` (`z.array(kebabRegex).min(1).max(5)`), `heroImage` (`imageSchema`), `heroImageAlt` (10–180), `authorTakeaway` (40–400), `sources` (`z.array(z.object({ label: z.string().min(2), url: httpHttpsUrlSchema })).min(1)` rechazando cualquier protocolo distinto de `http:` o `https:`) y `draft` (`z.boolean().default(true)`). Sin campo `slug` ni `schemaVersion`.

#### 11. `src/content.config.ts` (Create)
*   **Type / Scope:** Registro de colecciones de Astro 5.
*   **Proposed Changes:** Definir la colección `articulos` con `glob({ pattern: '**/index.md', base: './src/content/articulos', generateId })` usando `extractSlugFromEntryPath` y manteniendo un `Set` en memoria durante la carga que lance error si dos carpetas producen el mismo slug. Enlazar el esquema con `({ image }) => createBaseContentSchema(image())`.

---

### Fase 2: Utilidades de dominio, compilador Vega-Lite, generador OG y pruebas unitarias

*Punto de control al cerrar la Fase 2:* `npm test` (`vitest run`) finaliza con código `0` y el 100% de las pruebas aprobadas sin omisiones.

#### 12. `src/lib/articles.ts` (Create)
*   **Type / Scope:** Utilidades de consulta y funciones puras de artículos.
*   **Proposed Changes:** Separar funciones puras testeables (`filterAndSortPublished(entries, includeDrafts)`, `computeActiveCategories(entries)`, `getRelatedArticles(entries, current, limit = 3)` excluyendo el artículo actual, sumando `+3` por misma categoría y `+2` por cada etiqueta compartida y desempatando por `pubDate` descendente con fallback a más recientes, y `formatSpanishDate(date)` con `Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })`) de las funciones de consulta sobre `astro:content` (`getPublishedArticles()`, `getActiveCategories()`). En `import.meta.env.DEV`, las rutas de desarrollo permiten previsualizar artículos con `draft: true`; en build de producción (`import.meta.env.PROD`), `getPublishedArticles()` filtra estrictamente `draft === false`.

#### 13. `src/lib/vega.ts` (Create)
*   **Type / Scope:** Compilador asíncrono de Vega-Lite a SVG estático en Node.
*   **Proposed Changes:** Exponer `assertNoRemoteData(node)` (recorrido recursivo sobre el objeto spec rechazando cualquier clave `url` dentro de `data`, `datasets`, `layer`, `hconcat`, `vconcat`, `concat`, `facet`, `repeat` o `transform[].from.data`) y `async compileVegaLiteToSvg(spec): Promise<string>`. Reemplaza o rechaza `width: 'container'` fijando ancho numérico `560`, `autosize: { type: 'fit', contains: 'padding' }` y tipografía coherente con `tokens.css`; compila mediante `vegaLite.compile(normalizedSpec)`, instancia `new vega.View(vega.parse(vgSpec), { renderer: 'none', loader: blockedLoader })` (donde `blockedLoader` lanza error ante toda llamada a `load`/`http`/`file`), ejecuta `await view.toSVG()` y valida que el SVG resultante contenga `viewBox` y ningún `<script>` ni atributo `on*`.

#### 14. `src/lib/remark-vega-lite.ts` (Create)
*   **Type / Scope:** Plugin `remark` para bloques cercados ```` ```vega-lite ````.
*   **Proposed Changes:** Recorrer nodos `code` con `lang === 'vega-lite'` usando `unist-util-visit` (antes del resaltado Shiki), parsear el contenido con `JSON.parse` (validando la presencia de `spec`, `alt` y `caption` opcional; fallando el build con ubicación de archivo si el JSON es inválido), invocar `await compileVegaLiteToSvg(payload.spec)`, convertir el SVG resultante a nodos HAST con `hast-util-from-html` (`{ fragment: true }`) y emitir un nodo `mdast` con `data: { hName: 'figure', hProperties: { className: ['vega-chart'], role: 'img', 'aria-label': payload.alt }, hChildren: [...] }` (en lugar de un nodo `type: 'html'`), de modo que `remarkRehype: { allowDangerousHtml: false }` continúe eliminando cualquier HTML crudo escrito en Markdown sin descartar el gráfico generado.

#### 15. `src/lib/og.ts` (Create)
*   **Type / Scope:** Generador de tarjetas sociales PNG `1200×630` con Satori y `@resvg/resvg-js`.
*   **Proposed Changes:**
    *   Cargar tipografías `.woff` (`400` y `700`, subconjunto `latin` + `latin-ext` con soporte completo para `á, é, í, ó, ú, ü, ñ, Á, É, Í, Ó, Ú, Ü, Ñ, ¿, ¡`) desde `@fontsource/plus-jakarta-sans` mediante `createRequire`/`fs.readFileSync`.
    *   Exponer `resolveHeroImageDiskPath(entryFilePath)` que lee el frontmatter YAML de `entryFilePath` (con `yaml`) para obtener el valor relativo crudo de `heroImage` y resuelve la ruta absoluta en disco con `path.resolve(path.dirname(entryFilePath), rawHeroImage)`.
    *   Exponer `async renderArticleOgPng({ title, categoryLabel, dateLabel, heroImageDiskPath }): Promise<Buffer>`: redimensiona la portada con `sharp` a una miniatura JPEG en base64 (`440×440 px`, `fit: 'cover'`, calidad `80`), construye el árbol `1200×630` usando objetos VNode planos (`{ type, props: { style: { display: 'flex', ... }, children } }`, sin React ni JSX) con fondo editorial oscuro (`#0f172a`), etiqueta de categoría, título truncado a máximo `95` caracteres / `3` líneas, fecha en `es-MX`, marca `tendenciasia.dev` y miniatura, y rasteriza a PNG con `@resvg/resvg-js`.
    *   Exponer `async renderDefaultOgPng(): Promise<Buffer>`: tarjeta `1200×630` con fondo `#0f172a`, marca `TendenciasIA`, subtítulo editorial en español y dominio `tendenciasia.dev`.

#### 16. `tests/articles.test.ts`, `tests/vega.test.ts` y `tests/og.test.ts` (Create)
*   **Type / Scope:** Pruebas unitarias con Vitest.
*   **Proposed Changes:**
    *   `tests/articles.test.ts`: happy path y casos borde de `createBaseContentSchema` (`title` de 9/10/95/96 caracteres, `description` de 39/40/160/161, `tags` de 0/1/5/6, categoría fuera del enum, `sources[]` vacío, `sources[].url` con `javascript:alert(1)` y `data:text/html` rechazados), `extractSlugFromEntryPath` (carpeta válida vs. acentos/`ñ`/sin fecha), `formatSpanishDate` en límite UTC (`2026-12-17T00:00:00Z` -> `"17 de diciembre de 2026"` sin retroceder al día 16) y `getRelatedArticles` (pesos `+3`/`+2`, 0 coincidencias y catálogo con 1 único artículo).
    *   `tests/vega.test.ts`: gráfico de barras válido produce `<svg` con `viewBox` sin `<script>`, etiquetas largas en español (`á, é, í, ó, ú, ü, ñ`), rechazo de `data.url` en raíz y anidado en `layer[].data.url`, rechazo de `width: 'container'` (normalizado a `560`) y error ante especificación mal formada.
    *   `tests/og.test.ts`: `renderArticleOgPng` (con título de 95 caracteres incluyendo `á, é, í, ó, ú, ü, ñ, Á, É, Í, Ó, Ú, Ü, Ñ, ¿, ¡` y miniatura temporal generada con `sharp`) y `renderDefaultOgPng` devuelven buffers PNG válidos con dimensiones exactas `1200×630` (`sharp(buf).metadata()`) y peso `<500 KB`.

---

### Fase 3: Sistema CSS nativo, layouts, componentes, páginas, endpoints y artículo inaugural

*Punto de control al cerrar la Fase 3:* `npm run build` (`astro build`) finaliza con código `0`, generando `dist/` completo sin errores.

#### 17. Hojas de estilo CSS nativo (Create — 3 archivos)
*   **`src/styles/tokens.css`:** Variables CSS de paleta clara y oscura (`color-scheme: light dark` y `@media (prefers-color-scheme: dark)`), escala tipográfica fluida con `clamp()`, ancho de columna de lectura (`68ch`), radios y espaciados. Sin selectores `[data-theme]`.
*   **`src/styles/global.css`:** Reinicio mínimo, contenedor principal responsivo, estilos base accesibles, anillos `:focus-visible`, enlace de salto al contenido principal y reglas `prefers-reduced-motion`.
*   **`src/styles/prose.css`:** Tipografía editorial para cuerpo Markdown (encabezados, párrafos, citas `>`, listas, tablas con contenedor de desplazamiento horizontal móvil, bloques de código Shiki) y regla de `<figure class="vega-chart">` con fondo claro fijo (`#ffffff`), borde sutil y `svg { max-width: 100%; height: auto; }`.

#### 18. Layouts de Astro (Create — 2 archivos)
*   **`src/layouts/BaseLayout.astro`:** Props `{ title, description, ogImagePath?, ogType?, jsonLd? }`. Renderiza `<html lang="es">`, `<link rel="canonical">` absoluto, OpenGraph (`og:locale="es_MX"`, `og:image` HTTPS absoluta), `twitter:card="summary_large_image"`, bloque opcional `<script type="application/ld+json">` recibido por prop (con `WebSite` por defecto en portada), `SiteHeader`, `<main><slot /></main>`, `SiteFooter` y carga condicional únicamente en producción (`import.meta.env.PROD && PUBLIC_UMAMI_WEBSITE_ID`) del script `defer` sin cookies de Umami Cloud. Sin script inline de tema.
*   **`src/layouts/ArticleLayout.astro`:** Envuelve `BaseLayout.astro` pasando `BlogPosting` JSON-LD (`inLanguage: "es-MX"`). Renderiza etiqueta de categoría, `<h1>`, fecha de publicación y actualización opcional con `formatSpanishDate`, portada `<Image src={heroImage} alt={heroImageAlt} format="webp" widths={[640, 1200]} width={1200} sizes="(max-width: 768px) 100vw, 1200px" />`, `AuthorTakeaway`, `<div data-article-body class="prose"><slot /></div>`, `SourceList`, `ShareAndFollow` y `RelatedArticles`.

#### 19. Componentes UI de Astro (Create — 7 archivos)
*   **`src/components/SiteHeader.astro`:** Marca `TendenciasIA` enlazada a `/` y navegación generada con `getActiveCategories()` (omite categorías con `0` artículos).
*   **`src/components/SiteFooter.astro`:** Enlaces a `/acerca/`, `/privacidad/`, `/rss.xml` y perfiles X/TikTok (solo cuando estén configurados en `site.ts`).
*   **`src/components/ArticleCard.astro`:** Props `{ article, featured?: boolean }`. Tarjeta visual responsiva (variante destacada para el artículo principal en portada y variante de cuadrícula) con miniatura `<Image format="webp" widths={[640, 1200]} width={640} sizes="..." />`, etiqueta de categoría, título, descripción y fecha en `es-MX`.
*   **`src/components/AuthorTakeaway.astro`:** Prop `{ takeaway: string }`. Caja destacada de valoración editorial atribuida al autor.
*   **`src/components/SourceList.astro`:** Prop `{ sources: Array<{ label: string; url: string }> }`. Lista `<section data-sources-list>` con enlaces externos `target="_blank" rel="noopener noreferrer"` y etiqueta del dominio.
*   **`src/components/ShareAndFollow.astro`:** Props `{ url: string; title: string }`. Bloque de cierre con botón de copiar enlace / Web Share API (script encapsulado `<1.5 KB` en módulo externo compilado por Astro bajo `'self'`), enlaces a X/TikTok del autor y enlace al feed `/rss.xml`.
*   **`src/components/RelatedArticles.astro`:** Prop `{ articles }`. Muestra `2–3` tarjetas `ArticleCard` relacionadas (se omite si el arreglo está vacío).

#### 20. Páginas estáticas y endpoints (Create — 9 archivos)
*   **`src/pages/index.astro`:** Portada con el artículo publicado más reciente como `ArticleCard featured` y cuadrícula con el resto de artículos recientes.
*   **`src/pages/articulos/[slug].astro`:** `getStaticPaths()` devuelve artículos publicados (y borradores solo en `import.meta.env.DEV`), renderiza `<Content />` dentro de `ArticleLayout.astro`.
*   **`src/pages/categorias/[category].astro`:** `getStaticPaths()` genera páginas únicamente para categorías devueltas por `getActiveCategories()`.
*   **`src/pages/acerca.astro`:** Perfil del autor, propósito editorial de `tendenciasia.dev`, transparencia sobre redacción asistida y enlaces de contacto en X/TikTok.
*   **`src/pages/privacidad.astro`:** Aviso de privacidad en español declarando 0 cookies en v1, uso de Cloudflare Web Analytics y Umami Cloud sin cookies, y aviso de que una futura activación de anuncios incluiría un gestor de consentimiento (RGPD/ePrivacy).
*   **`src/pages/404.astro`:** Página `404` en español con enlace a la portada y hasta `3` artículos recientes.
*   **`src/pages/og/[slug].png.ts`:** Endpoint estático que genera `dist/og/<slug>.png` mediante `resolveHeroImageDiskPath` + `renderArticleOgPng` solo para artículos con `draft: false`.
*   **`src/pages/og/default.png.ts`:** Endpoint estático que genera `dist/og/default.png` mediante `renderDefaultOgPng`.
*   **`src/pages/rss.xml.ts`:** Feed RSS en español (`@astrojs/rss`) incluyendo únicamente artículos con `draft: false`.

#### 21. Activos públicos base y artículo inaugural (Create — 4 archivos)
*   **`public/favicon.svg`:** Icono SVG (`<5 KB`) de `tendenciasia.dev`.
*   **`public/robots.txt`:** `User-agent: *`, `Allow: /` (manteniendo accesibles `/x/` y `/tt/` para rastreadores sociales) y `Sitemap: https://tendenciasia.dev/sitemap-index.xml`.
*   **`src/content/articulos/2026-12-17-bienvenida-tendenciasia/hero.webp`:** Portada inicial `1200×630` (<`250 KB`) generada de forma reproducible durante la implementación mediante un comando Node + `sharp` sobre SVG editorial de la marca.
*   **`src/content/articulos/2026-12-17-bienvenida-tendenciasia/index.md`:** Artículo inaugural publicado (`draft: false`) que utiliza todos los campos obligatorios del esquema (`title`, `description`, `pubDate`, `category: noticias`, `tags`, `heroImage`, `heroImageAlt`, `authorTakeaway`, `sources[]`) e incluye un bloque ```` ```vega-lite ```` de demostración con datos declarativos locales para validar el pipeline completo.

---

### Fase 4: Seguridad, redirecciones, auditoría de build, skill local y documentación

*Punto de control al cerrar la Fase 4:* `npm run verify` finaliza con código `0`, y `npx wrangler dev` sirve `./dist` validando cabeceras y redirecciones localmente.

#### 22. `public/_headers` (Create)
*   **Type / Scope:** Cabeceras de seguridad, vista previa `noindex` y caché en Cloudflare Static Assets.
*   **Proposed Changes:**
    *   En `/*`:
        *   `Strict-Transport-Security: max-age=31536000; includeSubDomains`
        *   `X-Content-Type-Options: nosniff`
        *   `Referrer-Policy: strict-origin-when-cross-origin`
        *   `Permissions-Policy: camera=(), microphone=(), geolocation=()`
        *   `Content-Security-Policy: default-src 'self'; script-src 'self' https://static.cloudflareinsights.com https://cloud.umami.is; connect-src 'self' https://cloudflareinsights.com https://api-gateway.umami.dev https://cloud.umami.is; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'`
    *   En `https://*.workers.dev/*`: `X-Robots-Tag: noindex`.
    *   En `/_astro/*`: `Cache-Control: public, max-age=31536000, immutable`.
    *   En `/og/*`: `Cache-Control: public, max-age=3600, stale-while-revalidate=86400`.

#### 23. `public/_redirects` (Create)
*   **Type / Scope:** Redirecciones permanentes y rutas cortas paramétricas en Cloudflare Static Assets.
*   **Proposed Changes:** Encabezado reservado arriba para eventuales reglas manuales `301` (siempre antes de las reglas dinámicas) seguido de las `3` reglas paramétricas `302`:
    *   `/tt /?utm_source=tiktok&utm_medium=social 302`
    *   `/tt/:slug /articulos/:slug/?utm_source=tiktok&utm_medium=social 302`
    *   `/x/:slug /articulos/:slug/?utm_source=x&utm_medium=social 302`

#### 24. `scripts/audit-dist.mjs` y `tests/audit.test.ts` (Create)
*   **Type / Scope:** Auditoría post-build bloqueante y pruebas unitarias de sus validadores puros.
*   **Proposed Changes:** `scripts/audit-dist.mjs` (con funciones puras exportables probadas en `tests/audit.test.ts`) lee `src/content/articulos/**/index.md` con `yaml` y verifica `dist/`:
    1.  **Imágenes fuente en Git:** archivos de imagen en `src/content/articulos/` emiten advertencia si `>500 KB` y bloquean si `>1.5 MB`.
    2.  **Imágenes WebP emitidas:** archivos WebP en `dist/_astro/` emiten advertencia si `>250 KB` y bloquean si `>500 KB`.
    3.  **Aislamiento de borradores:** ningún slug con `draft: true` existe en `dist/articulos/`, `dist/og/`, `dist/sitemap-*.xml`, `dist/rss.xml`, `dist/index.html` ni `dist/categorias/`.
    4.  **HTML, SEO, tarjetas OG y seguridad del cuerpo:** cada artículo publicado en `dist/articulos/<slug>/index.html` contiene `<html lang="es">`, `<link rel="canonical">` absoluto, `og:title`, `og:description`, `og:image` HTTPS apuntando a `dist/og/<slug>.png` existente con dimensiones `1200×630` (`sharp().metadata()`) y `<500 KB`, `twitter:card="summary_large_image"`, sección `data-sources-list` y ausencia de `<script>`, `<iframe>`, `<object>` o enlaces `javascript:` dentro de `[data-article-body]`.
    5.  **Presupuesto de JS:** suma de los scripts locales referenciados por cada página de artículo (excluyendo `<script type="application/ld+json">` y scripts externos de analítica) `<50 KB` comprimidos con `zlib.gzipSync`.
    6.  **Base técnica y cuotas:** existencia de `dist/404.html`, `dist/robots.txt`, `dist/rss.xml`, `dist/sitemap-index.xml`, `dist/acerca/index.html` y `dist/privacidad/index.html`; conteo total de archivos en `dist/` con advertencia `>=10,000` y bloqueo `>=18,000`.
    Ante cualquier incumplimiento, imprime archivo, regla incumplida y valor detectado y retorna código de salida `1`.

#### 25. `.gemini/skills/tendenciasia-redactor/SKILL.md` (Create)
*   **Type / Scope:** Skill local de redacción asistida para Antigravity / Gemini CLI.
*   **Proposed Changes:** Instrucciones en español para redactar borradores en `src/content/articulos/YYYY-MM-DD-<slug-ascii>/index.md` con `draft: true`, ordenando al agente leer directamente `src/lib/content-schema.ts` y `src/data/site.ts` como fuente única de verdad (sin archivo `content_contract.md` duplicado). Prohíbe generar imágenes raster, escribir HTML crudo o modificar archivos fuera de `src/content/articulos/`; permite bloques ```` ```vega-lite ```` únicamente ante solicitud explícita del autor y recuerda el flujo de revisión humana + `npm run dev` + cambio a `draft: false` + `npm run verify`.

#### 26. `README.md` (Create)
*   **Type / Scope:** Manual operativo del repositorio.
*   **Proposed Changes:** Documentar prerrequisitos (`.nvmrc`), flujo editorial (`draft: true` -> `npm run dev` -> cambiar a `draft: false` -> `npm run verify` -> `git push origin main`), configuración de Cloudflare Workers Builds (`NODE_VERSION=22.14.0`, comando de build `npm run verify`), configuración separada en Cloudflare DNS/Rules (registro proxied `AAAA 100::` para `www` + redirección `301` `www.tendenciasia.dev/*` -> `https://tendenciasia.dev/$1`, alertas por correo de fallos de build), variables de Umami Cloud Free, monitor HTTP externo (por ejemplo, UptimeRobot o Better Stack) y rollback (`npx wrangler rollback` o panel web de Cloudflare / `git revert`).

### Verification Plan

*   **Compilation/Build:** `npm run check` (`astro check`) y `npm run build` (`astro build`) deben finalizar con código `0` y sin errores ni advertencias de `astro check`.
*   **Unit Tests:** `npm test` (`vitest run`) ejecutando `tests/articles.test.ts`, `tests/vega.test.ts`, `tests/og.test.ts` y `tests/audit.test.ts` debe finalizar con código `0` y 100% de las pruebas aprobadas sin omisiones.
*   **Static Analysis & Pre-Publish Audit:** `npm run verify` debe aprobar todas las puertas bloqueantes de `scripts/audit-dist.mjs` (imágenes fuente `<=1.5 MB`, WebP `<=500 KB`, aislamiento de borradores en `dist/sitemap-*.xml`/`rss.xml`/`articulos`/`og`, tarjetas OG `1200×630` `<500 KB`, meta tags obligatorios, JS local `<50 KB` en `gzip`, páginas base presentes y archivos `<18,000`).
*   **E2E / Smoke Verification (Local y Cloudflare):**
    1.  Revisión local con `npx wrangler dev` (sirviendo `./dist` con `wrangler.jsonc`, `public/_headers` y `public/_redirects`) en viewports de `375 px` y `1280 px` (modo claro y oscuro): `0 px` de desbordamiento horizontal, SVG del bloque `vega-lite` contenido en `375 px` con contraste legible en modo oscuro y sin etiquetas recortadas, copiado de enlace al portapapeles, `302` en `/tt`, `/tt/bienvenida-tendenciasia` y `/x/bienvenida-tendenciasia`, `404` en español ante ruta inexistente, y textos en español (`es-MX`) en navegación, fechas y `404`.
    2.  Prueba negativa de borrador: crear un artículo temporal con `draft: true`, ejecutar `npm run verify`, comprobar que el build finaliza con código `0` y que el slug no aparece en `dist/articulos/`, `dist/og/`, `dist/sitemap-*.xml`, `dist/rss.xml`, `dist/index.html` ni `dist/categorias/`; eliminar el artículo temporal al concluir.
    3.  Validación de portabilidad en Linux x64 (`npm ci && npm run verify`) para confirmar resolución de `@resvg/resvg-js` y `sharp` antes del despliegue.
    4.  Tras el primer despliegue en Cloudflare Workers with Static Assets, verificar mediante `curl -I`: `301` de `https://www.tendenciasia.dev/` a `https://tendenciasia.dev/`, `302` de `/tt` y `/tt/<slug>` con query UTM, HTTP `404` en ruta inexistente, presencia de cabeceras de `public/_headers` (HSTS, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, CSP, `Cache-Control` `immutable` en `/_astro/*` y TTL revalidable en `/og/*`) y `X-Robots-Tag: noindex` en una URL de vista previa `*.workers.dev`. Confirmar registro de `utm_source` en Umami Cloud (si `PUBLIC_UMAMI_WEBSITE_ID` está configurado) y validar la tarjeta `summary_large_image` (`1200×630`, título y descripción en español) en un validador OpenGraph/X.

--------------------------------------------------------------------------------

<!-- Provenance: Indicates initial structural drafting via EGM. -->

*Drafted with EGM*
