# TendenciasIA (tendenciasia.dev)

* **Author:** Erick Daniel Martinez Martinez
* **Date:** 2026-12-16

## Overview

TendenciasIA (`tendenciasia.dev`) es una plataforma editorial personal en español sobre noticias y tendencias de inteligencia artificial, construida y operada por un solo autor (Erick) con cadencia irregular y presupuesto fijo de \$0/mes en infraestructura sobre Cloudflare (cubriendo únicamente la renovación anual del dominio ya adquirido). El sitio funciona como destino de lectura más profundo y visualmente cuidado para visitantes que llegan desde campañas personales en X (Twitter) y TikTok.

El flujo de creación es 100% local en la computadora del autor: detectar un tema relevante en X, redactar el artículo con apoyo de una skill personalizada de Gemini en local (que se irá refinando de forma iterativa con los primeros artículos), incorporar las imágenes aportadas manualmente por el autor y —solo cuando el autor lo solicite explícitamente— generar algún gráfico sencillo en formato declarativo basado en datos, revisar el resultado en local y publicarlo sin escribir HTML a mano. Los tutoriales técnicos quedan fuera de alcance en la versión 1.

## Analysis

### Estado de los revisores Goldfish

| Revisor | Estado |
| --- | --- |
| `egm-design` | `completed` |
| `egm-codebase-details` | `completed` |
| `egm-zoom-out` | `completed` |
| `egm-comprehension` | `completed` |
| `egm-implementation-readiness` | `completed` |
| `egm-structural` | `completed` |
| `egm-inventive-catalyst` | `completed` |

### 1. Arquitectura central: Astro estático en Git sobre Cloudflare Workers with Static Assets (Resuelto)

Los siete revisores coincidieron en descartar una base de datos en ejecución (Cloudflare D1), renderizado dinámico en servidor (Workers SSR) y un editor web en navegador (Tiptap):

* **Protección frente a picos virales:** El tráfico desde X y TikTok llega en ráfagas cortas. El plan gratuito de Workers impone un límite duro de **100,000 solicitudes/día** (compartidas en toda la cuenta) y 10 ms de CPU por solicitud; D1 limita a **5 millones de filas leídas/día**. Un sitio dinámico cae en errores hasta las `00:00 UTC` durante un pico viral.
* **Arquitectura fijada:** Sitio propio 100% estático en **Astro (`output: 'static'`)** con Content Collections tipadas (Zod) y archivos Markdown/MDX versionados en Git, partiendo de una base editorial propia y ligera sin programar CMS, autenticación ni APIs CRUD.
* **Destino en Cloudflare:** **Cloudflare Workers with Static Assets** (`wrangler.jsonc` apuntando a `./dist`, sin script de Worker interceptando activos estáticos). Ofrece solicitudes y ancho de banda ilimitados a \$0 sin tarjeta de crédito, dentro de los topes gratuitos de **20,000 archivos** por despliegue, **25 MiB** por archivo y **3,000 minutos de build/mes** (límite de 20 minutos por build). Para evitar roturas tras meses de inactividad, se fija la versión de Node (`.nvmrc` + variable en Cloudflare) y se mantiene el conjunto de dependencias al mínimo.

### 2. Contrato de contenido, skill iterativa de Gemini y validación previa (Resuelto)

* **Contrato desacoplado del diseño:** Cada artículo vive como una carpeta autocontenida (`src/content/articulos/YYYY-MM-DD-<slug-ascii>/index.mdx` o `.md` + imágenes relativas). La skill de Gemini vive versionada en el repositorio (`.gemini/skills/<nombre>/SKILL.md`) y emite únicamente texto declarativo y metadatos YAML; nunca HTML ni CSS de plantilla. El renderizador Markdown desactiva HTML crudo y SVG sin sanitizar para evitar inyección desde citas de X.
* **Evolución iterativa de la skill:** El contrato de archivos y el esquema Zod se fijan desde el día 1, mientras que el prompt y estilo de la skill de Gemini se pulen iterativamente conforme se publican los primeros artículos reales. El sitio permanece 100% utilizable editando Markdown manualmente sin depender de Gemini.
* **Bucle local de revisión y publicación:** Los borradores inician con `draft: true`, pasan por una verificación local bloqueante (`npm run verify`: esquema Zod, aislamiento de borradores en build, existencia de imágenes/enlaces locales y validación de metadatos sociales) y se revisan en vista previa local antes de cambiar `draft: false` y hacer `git push`.

### 3. Imágenes aportadas por el autor y gráficos deterministas bajo demanda (Resuelto)

Separar imágenes de gráficos elimina tanto los errores visuales como el riesgo de cuotas de APIs de imagen con IA:

* **Imágenes aportadas manualmente (sin generación raster con IA):** El autor entrega directamente las imágenes de portada o apoyo. Esto elimina por completo la dependencia de cuotas o facturación de modelos generadores de imagen. En el flujo local/build, las imágenes se comprimen a WebP (ancho máximo 1400–1600 px, meta <250 KB, límite máximo de rechazo 500 KB en validación) con variantes responsivas acotadas (`[640, 1200]`) para cuidar el rendimiento móvil y el tope de 20,000 archivos.
* **Sin Cloudflare R2 en v1:** R2 requiere tarjeta de crédito y cobra excedentes automáticamente (sin tope duro). En v1 las imágenes comprimidas viven como activos estáticos en Git/Cloudflare; solo se evaluará R2 con reglas estrictas de caché si el repositorio supera 500 MB o `dist/` supera 10,000 archivos.
* **Gráficos sencillos solo bajo demanda:** Cuando el autor pida explícitamente un gráfico para un artículo, se generará en formato determinista basado en datos o código (tablas Markdown, Mermaid o Vega-Lite compilado a SVG estático en tiempo de build), evitando texto en español deformado, cifras inventadas y pérdida de legibilidad en pantallas móviles de 375 px.

### 4. Topología de URLs y compatibilidad futura con tutoriales (Resuelto)

* **Rutas inmutables desde v1:** Los enlaces compartidos en X y TikTok no pueden modificarse después de publicarse. v1 congela `/articulos/<slug>/` (con slugs en ASCII kebab-case sin acentos ni `ñ`) y reserva `/tutoriales/<slug>/` para v2, respaldado por una política de redirecciones `301` en `_redirects` ante cualquier cambio excepcional.
* **Esquema extensible:** Frontmatter base con `schemaVersion: 1`, `title`, `description` (≤160 caracteres), `slug`, `pubDate`, `updatedDate` (opcional), `category` (lista cerrada de 3–5 categorías), `tags`, `heroImage`, `heroImageAlt`, `draft` y `sources[]` (`{ label, url }`). Los futuros tutoriales extenderán esta misma base sin migrar los artículos existentes.

### 5. Embudo X/TikTok, tarjetas sociales y medición de campañas (Resuelto)

* **Aterrizaje desde TikTok y tarjetas de X:** Como TikTok envía visitas a la portada vía enlace en biografía, la portada destacará de forma clara los artículos recientes con tarjetas visuales sin depender de una estética de "último minuto" que castigue la cadencia irregular. Para X y mensajería, cada artículo emitirá HTML estático con `og:title`, `og:description`, `twitter:card="summary_large_image"` y `og:image` en URL HTTPS absoluta (`1200×630` en JPEG/PNG <300–500 KB, generable en build con Satori/Resvg o a partir de la portada).
* **Rendimiento móvil y UI 100% en español:** Presupuesto estricto de JavaScript en cliente (<50 KB comprimido, cercano a 0 KB para lectura en WebViews con caché fría), `<html lang="es">`, cero cadenas residuales en inglés y bloque al final de cada artículo con 2–3 artículos relacionados, enlaces a los perfiles de X/TikTok del autor y botón de compartir/copiar enlace.
* **Atribución de campañas a \$0:** Dado que Cloudflare Web Analytics elimina `?utm_source=...` y los WebViews de X/TikTok suelen omitir el `Referer`, se combinará **Cloudflare Web Analytics** (Core Web Vitals sin cookies) con atribución gratuita compatible con UTM (**Umami Cloud Free**) y rutas cortas estáticas en `_redirects` (`/x/<slug>` y `/tt/<slug>`), asumiendo la pérdida natural si el usuario cambia al navegador externo del sistema.

### 6. Credibilidad editorial, SEO en español y preparación para anuncios futuros (Resuelto)

* **Fuentes y criterio editorial:** El esquema exige enlaces a fuentes originales (`sources[]`), fechas visibles de publicación/actualización y un bloque breve de contexto o valoración revisada por el autor, reduciendo el riesgo de rechazo futuro en AdSense por "contenido de bajo valor".
* **Base SEO y operación:** Incluir `sitemap.xml`, `rss.xml`, `robots.txt`, JSON-LD (`Article`/`BlogPosting` en español), páginas `/acerca` y `/privacidad`, cabeceras básicas de seguridad en `_headers` (`CSP`, `HSTS`, `X-Content-Type-Options`, `Referrer-Policy`), búsqueda estática opcional con Pagefind, notificaciones por correo ante fallos de build y un monitor gratuito externo de disponibilidad.
* **Anuncios diferidos:** Cero scripts de anuncios en v1. Mantener soporte limpio para `public/ads.txt` y contenedores estables en plantilla para el futuro, registrando que activar AdSense más adelante exigirá añadir un gestor de consentimiento de cookies (CMP) para lectores de España y la Unión Europea.

### 7. Contradicciones inventivas, transformaciones y Resultado Final Ideal (TRIZ)

1. **Diseño editorial propio y publicación sin tocar HTML vs. \$0/mes y cero mantenimiento de CMS/base de datos**
   * *Transformaciones:* **Inversión** (Git como almacén de contenido en vez de base de datos + editor web), **Acción Preliminar** (compilación de diseño, tipografía, tarjetas OG y compresión WebP en build) y **Extracción** (la skill emite contenido declarativo; las plantillas Astro controlan la presentación).
   * *Compromisos secundarios:* Latencia de publicación de segundos a ~2 minutos tras `git push`; ediciones urgentes desde celular requieren interfaz web de GitHub; la validación en build rechaza despliegues si el frontmatter viola el esquema.
   * *Resultado Final Ideal (IFR):* La skill local genera un paquete de artículo validado con las imágenes aportadas por el autor y el push compila una publicación propia con diseño cuidado en el borde con cero base de datos, cero CMS, cero HTML escrito a mano y \$0/mes.

2. **Velocidad de redacción asistida por IA vs. legibilidad de gráficos, credibilidad factual y viabilidad futura de AdSense**
   * *Transformaciones:* **Segmentación** (imágenes aportadas por el autor separadas de gráficos de datos vectoriales bajo demanda), **Extracción** (fuentes verificables y contexto revisado obligatorios en el esquema) y **Convertir daño en beneficio** (los errores de formato del LLM detienen el despliegue en la verificación local antes de llegar a producción).
   * *Compromisos secundarios:* Mantener un conjunto acotado de componentes de gráfico sincronizado con la skill; una revisión humana breve antes de cada `git push`.
   * *Resultado Final Ideal (IFR):* Cuando se solicita un gráfico, se renderiza con tipografía nítida y cifras verificables sin escribir SVG a mano, y la verificación local impide que borradores sin fuentes o mal estructurados lleguen a producción.

3. **Tráfico efímero en navegadores internos de X/TikTok vs. visitas recurrentes sin cuentas de usuario ni backend**
   * *Transformaciones:* **Acción Preliminar** (tarjetas OG, HTML estático liviano y artículos relacionados precalculados en build), **Intermediario** (retención mediante RSS y, si se adopta más adelante, boletín externo gratuito sin base de datos propia) y **Amortiguación Previa** (activos estáticos inmutables servidos desde la caché de Cloudflare que absorben picos virales a costo \$0).
   * *Compromisos secundarios:* La calidad de los artículos relacionados depende de mantener categorías y etiquetas consistentes; un proveedor externo de boletín introduce límites propios si se añade en el futuro.
   * *Resultado Final Ideal (IFR):* Cualquier pico viral desde X o TikTok carga en menos de un segundo en móvil a costo \$0, dirige al lector hacia artículos relacionados precalculados y permite seguimiento recurrente sin cuentas ni base de datos.

## Goals vs. Non-Goals

* **In-Scope Goals (v1):**
  * Plataforma editorial propia en español en `https://tendenciasia.dev` (con redirección 301 desde `www`), 100% estática en **Astro** y desplegada en **Cloudflare Workers with Static Assets** a \$0/mes.
  * Flujo local de un solo autor respaldado en Git + Markdown/MDX con esquema Zod estricto, vista previa local y validación automática previa a producción (`npm run verify`).
  * Skill local de Gemini versionada en el repositorio que se refina iterativamente conforme se publican artículos.
  * Imágenes aportadas manualmente por el autor (optimizadas a WebP en build) y soporte para gráficos sencillos deterministas (tablas, Mermaid o Vega-Lite a SVG) solo cuando el autor los solicite.
  * Diseño visual cuidado, móvil primero (WebViews de X y TikTok), 100% en español, <50 KB de JS en páginas de artículo y tarjetas OpenGraph/X `1200×630` validadas en build.
  * URLs `/articulos/<slug>/` (reservando `/tutoriales/<slug>/`), política `_redirects`, fuentes obligatorias (`sources[]`), base SEO (`sitemap.xml`, `rss.xml`, `robots.txt`, `/acerca`, `/privacidad`), cabeceras `_headers` y atribución gratuita de campañas X/TikTok (Cloudflare Web Analytics + Umami Cloud Free + rutas `/x/<slug>` y `/tt/<slug>`).

* **Out-of-Scope Non-Goals (v1):**
  * Tutoriales técnicos paso a paso y mantenimiento de versiones de herramientas (pospuesto para v2).
  * Base de datos en ejecución (Cloudflare D1 u otra), renderizado dinámico en servidor (SSR) y panel CMS con editor Tiptap.
  * Generación automática de imágenes raster con IA.
  * Cuentas de usuario, inicio de sesión, comentarios propios o soporte multi-autor.
  * Llamadas a APIs de IA desde el servidor o panel web de generación.
  * Integración activa de redes de anuncios (AdSense) y gestor de consentimiento de cookies (pospuesto hasta tener catálogo y tráfico suficiente).
  * Almacenamiento externo de medios en Cloudflare R2 en v1 (pospuesto por requerir tarjeta de crédito y facturación por excedentes).

## Alternatives Weighed

1. **CMS propio con Cloudflare D1 + Workers SSR + editor Tiptap**
   * *Razón de descarte (consenso técnico + confirmación del autor):* Duplica la fuente de verdad frente al flujo local con Gemini, añade autenticación, APIs CRUD y riesgo XSS, y expone el sitio al tope duro de 100,000 solicitudes/día de Workers Free durante picos de X/TikTok.
2. **Plataforma de publicación gestionada con dominio propio (ej. Hashnode)**
   * *Razón de descarte (decisión del autor):* El autor quiere construir y controlar su propia plataforma como proyecto personal, manteniendo control total del diseño visual y de la futura incorporación de tutoriales y anuncios.
3. **Hugo como generador estático en lugar de Astro**
   * *Razón de descarte (compromiso técnico evaluado):* Hugo aporta un binario único sin árbol de dependencias Node, pero Astro (`output: 'static'`) ofrece validación tipada de frontmatter con Zod (`src/content.config.ts`), ergonomía superior con MDX para gráficos deterministas bajo demanda y futuros tutoriales interactivos, y optimización nativa de imágenes/OG manteniendo 0 KB de JS por defecto en lectura. El riesgo de deriva de Node en Astro se mitiga fijando `.nvmrc` y manteniendo mínimas dependencias.
4. **Generación automática de imágenes raster y gráficos con modelos de imagen IA**
   * *Razón de descarte (decisión del autor + calidad/costo):* El autor suministrará directamente las imágenes (evitando límites de cuota o cobro de APIs de imagen), y los gráficos sencillos bajo demanda se generarán en formato determinista basado en datos para evitar texto en español deformado y cifras inventadas.
5. **Panel web privado en `tendenciasia.dev` llamando a APIs de Gemini en servidor**
   * *Razón de descarte (decisión del autor):* Todo el flujo de redacción corre localmente en la computadora del autor para evitar costos de API en servidor, manejo de llaves y backend adicional.
6. **Cloudflare R2 para almacenar imágenes desde v1**
   * *Razón de descarte para v1 (riesgo de costo):* Exige tarjeta de crédito y cobra excedentes sin tope duro, incumpliendo la restricción de \$0 sin riesgo de cobro. Los activos estáticos comprimidos cubren cientos de artículos sin tarjeta.
7. **Incluir tutoriales de instalación y uso en la versión 1**
   * *Razón de descarte (decisión del autor):* Pospuesto para lanzar primero la plataforma editorial de artículos y evitar en v1 la carga operativa de mantener tutoriales actualizados.

## Key Decisions & Staging for Next Steps

Todas las decisiones arquitectónicas y de alcance para la v1 quedaron cerradas y listas para entrar a `/egm-draft`:

* **Stack y despliegue:** Plataforma propia 100% estática en **Astro (`output: 'static'`)** con Content Collections + Zod, desplegada en **Cloudflare Workers with Static Assets** (`wrangler.jsonc` apuntando a `./dist`) a \$0/mes, sin base de datos, sin SSR, sin Tiptap y sin R2 en v1.
* **Contrato editorial y skill iterativa:** Carpeta autocontenida por artículo en `src/content/articulos/YYYY-MM-DD-<slug-ascii>/`, HTML crudo desactivado, `sources[]` obligatorio, validación bloqueante (`npm run verify`) antes de desplegar, y skill local de Gemini en `.gemini/skills/` que evoluciona con los primeros artículos publicados.
* **Medios y gráficos:** Imágenes provistas por el autor y comprimidas a WebP (<250 KB, límite de rechazo 500 KB, variantes `[640, 1200]`); gráficos sencillos deterministas (tablas, Mermaid o Vega-Lite a SVG en build) únicamente cuando el autor los pida.
* **URLs, social y medición:** Rutas fijas `/articulos/<slug>/` (reservando `/tutoriales/<slug>/`), redirecciones `301` en `_redirects`, tarjetas OG/X `1200×630` (JPEG/PNG) validadas en build, UI 100% en español, Cloudflare Web Analytics + Umami Cloud Free + enlaces cortos `/x/<slug>` y `/tt/<slug>`.
* **Base operativa y futuro:** `sitemap.xml`, `rss.xml`, `robots.txt`, `/acerca`, `/privacidad`, `_headers` de seguridad, versión fija de Node (`.nvmrc`) y cero código de anuncios en v1 (dejando preparada la ruta para `public/ads.txt` y CMP si se activa AdSense después).
