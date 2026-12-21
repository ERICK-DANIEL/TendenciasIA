---
name: tendenciasia-redactor
description: >-
  Redacta borradores de artículos en español para tendenciasia.dev a partir de temas
  detectados en X, fuentes verificables e imágenes locales aportadas por el autor.
---

# Skill local de redacción para TendenciasIA (`tendenciasia.dev`)

Usa esta skill para preparar borradores de artículos en español de México (`es-MX`) dentro del repositorio local de TendenciasIA.

## Fuente única de verdad (obligatorio antes de escribir)

Antes de redactar cualquier archivo, lee directamente estos dos archivos del repositorio para respetar el contrato vigente sin depender de copias manuales:

1. `src/lib/content-schema.ts`: reglas exactas de carpetas (`YYYY-MM-DD-<slug-ascii>/index.md`), longitudes mínimas/máximas, enum de categorías, formato de etiquetas y esquema de `sources[]`.
2. `src/data/site.ts`: catálogo de categorías (`noticias`, `modelos`, `herramientas`, `analisis`), idioma y metadatos editoriales.

## Qué debes crear

- Crea únicamente la carpeta del borrador en `src/content/articulos/YYYY-MM-DD-<slug-ascii>/index.md`.
- El nombre de carpeta debe cumplir `YYYY-MM-DD-<slug-ascii>` en minúsculas ASCII `kebab-case` (sin acentos, sin `ñ` y sin espacios).
- **No declares el campo `slug` en el frontmatter**: el sistema deriva el `slug` automáticamente del nombre de carpeta.
- **`pubDate` con fecha y hora exacta (`-06:00`):** incluye siempre la hora exacta de creación/publicación en formato ISO 8601 con zona horaria de México (`YYYY-MM-DDTHH:MM:SS-06:00`, nunca `T00:00:00Z`), para que múltiples artículos del mismo día se ordenen estrictamente del más reciente al más antiguo y conserven su fecha local correcta.
- Establece siempre `draft: true` en el frontmatter.
- Referencia la imagen de portada aportada por el autor mediante ruta relativa local (`heroImage: ./hero.webp` o el nombre exacto del archivo que el autor coloque en la carpeta), redacta `heroImageAlt` para accesibilidad (no se imprime como pie de foto) y añade `heroImageCredit` (y `heroImageCreditUrl` opcional) indicando únicamente la fuente de donde se obtuvo la imagen.
- Incluye siempre `authorTakeaway` (40–400 caracteres) como borrador para que el autor lo revise y ajuste con su postura final.
- Incluye al menos una entrada verificable en `sources[]` usando únicamente URLs `http://` o `https://` reales aportadas o verificadas en la sesión. Nunca inventes enlaces ni cifras.

## Reglas de SEO, accesibilidad, rendimiento y GEO (obligatorio)

Para mantener **100/100/100/100** en PageSpeed Insights / Lighthouse (Rendimiento, Accesibilidad, Prácticas recomendadas y SEO) y evitar advertencias en `seomator`:

- **`title` (título y `<h1>`):** apunta a **35–45 caracteres** (máximo 58 caracteres). Mantenerlo hasta 45 caracteres permite que el `<title>` completo (`{title} | TendenciasIA`) quede en 50–60 caracteres (<= 580 px en Google), evitando truncamiento y evitando que `<title>` y `<h1>` sean idénticos. Coloca el tema o entidad principal al inicio.
- **`description` (meta descripción):** apunta a **120–130 caracteres** (mínimo 120 para no quedarse corta y máximo ~130–140 para no superar los ~920 px en SERP; aunque el esquema valida 40–160, 120–130 evita truncamiento).
- **`heroImageAlt` y texto `alt` de imágenes en el cuerpo:** entre **30 y 120 caracteres** (nunca superes 125 caracteres). Describe directamente lo que muestra la imagen **sin prefijos genéricos** como `"Imagen de..."`, `"Foto de..."`, `"Banner de..."`, `"Captura de..."`, `"Logo de..."` o `"Icono de..."`. Toda imagen insertada en el Markdown (`![alt](./archivo.webp)`) debe llevar `alt` descriptivo no vacío.
- **Slug de carpeta (`YYYY-MM-DD-<slug-ascii>`):** breve (3–6 palabras clave), descriptivo y sin palabras vacías innecesarias.
- **Encabezados (`##` y `###`):** concisos y claros (**10–70 caracteres**), sin saltar niveles (`##` → `###`) y **nunca uses `#` (`<h1>`)** dentro del Markdown porque el título del frontmatter ya genera el único `<h1>` de la página.
- **Extensión, DOM compacto y estructura para buscadores e IA:** escribe al menos **350 palabras** (objetivo 500–1,200 palabras) con párrafos directos y al menos una lista (`-` / `1.`) o tabla comparativa bien estructurada (máximo **3–4 columnas** e idealmente **<= 12 filas**; el compilador añade automáticamente `scope` y `<caption>` accesible a las tablas). Evita listas profundamente anidadas o tablas enormes que inflen el tamaño y profundidad del DOM en móvil.
- **Enlaces rastreables, HTTPS y texto descriptivo:** usa `https://` siempre que el destino lo soporte, nunca dejes enlaces vacíos ni URLs desnudas como ancla, y nunca uses textos genéricos como `"aquí"`, `"clic aquí"`, `"leer más"`, `"ver"` o `"enlace"`; describe el recurso enlazado.
- **Fuentes primarias y actualizaciones:** prioriza documentación oficial, anuncios primarios, artículos científicos (`arxiv.org`, `.edu`, `.gov`) o repositorios originales en `sources[]`. Cuando edites un artículo ya publicado, añade o actualiza `updatedDate`.

## Reglas de formato, variedad estructural y gráficos

- Redacta en **Markdown puro** (sin HTML crudo, sin `<script>`, sin `<iframe>`, sin JSX ni componentes MDX).
- **Puntuación natural en prosa (sin rayas `—` como paréntesis):** para incisos aclaratorios usa paréntesis `(...)` o comas en lugar de rayas (`—...—`). Reserva `—` únicamente como separador `Título — Fuente` en `sources[].label` cuando convenga.
- **Citas/tarjetas destacadas (`>`) solo cuando sean necesarias:** no coloques un `blockquote` por costumbre en cada artículo; úsalo únicamente para una cita textual clave o una advertencia indispensable (máximo uno por artículo).
- **Variedad estructural entre artículos:** evita repetir la misma plantilla en todas las notas. Alterna recursos según el tema: cronologías con `###`, tablas compactas de 2–3 columnas, esquemas o fragmentos en bloques de código, listas prácticas, gráficos `vega-lite` o tarjetas nativas de flujo (`flow`).
- **Tarjetas nativas de flujo (```` ```flow ````):** cuando necesites resumir un proceso, migración o arquitectura en **2 a 4 pasos breves**, prefiere un bloque cercado ```` ```flow ```` en lugar de generar una imagen con mucho texto. El plugin `src/lib/remark-editorial-flow.ts` lo compila a HTML semántico (`<ol class="editorial-flow">`) sin fondo externo, con `0 KB` de JS y soporte automático para modo claro/oscuro. Mantén cada tarjeta ligera (`number`, `kicker`, `title`, `summary` en 1 frase corta, `meta` opcional y `highlight: true` solo en 1 tarjeta si aporta foco).
- **Tablas legibles sin scroll:** usa **máximo 3–4 columnas** por tabla; cualquier dato idéntico en todas las filas (por ejemplo ventana de contexto o IDs) colócalo en una frase introductoria o nota al pie en lugar de añadir columnas anchas.
- **Imágenes locales y dirección visual (nunca URLs remotas):** nunca enlaces imágenes externas (`https://...`) dentro del Markdown, ya que la CSP del sitio (`img-src 'self' data:`) las bloquea y provoca errores de consola en Lighthouse. Todas las imágenes viven dentro de la carpeta del artículo (cada archivo fuente por debajo de `1.5 MB`, objetivo `<= 500 KB`, ancho recomendado `<= 1200 px` y salida WebP `<= 200 KB`). Cuando el autor pida crear una ilustración editorial o portada programática (SVG/WebP local), evita marcos negros repetitivos o barras laterales de plantilla: prioriza composiciones artísticas a sangre completa (*full-bleed*) con identidad propia para cada tema.
- **Gráficos `vega-lite` (solo bajo petición explícita):** incluye un bloque cercado ```` ```vega-lite ```` únicamente cuando el autor lo solicite expresamente y proporcione los datos.
  - Usa siempre datos locales en `spec.data.values` (nunca `data.url`), limitando la densidad de puntos (`<= 50` recomendados) para mantener el SVG ligero y el DOM compacto.
  - Proporciona un objeto JSON válido con `alt` obligatorio y descriptivo en español (30–160 caracteres con el dato o tendencia principal), `spec` válido y `title` / `caption` opcionales.
  - Usa colores con contraste accesible sobre fondo `#ffffff` (WCAG AA: `>= 4.5:1` en texto y `>= 3:1` en marcas gráficas).
  - Evita `width: "container"` (o ten en cuenta que el compilador lo normaliza a `560 px`).

## Restricciones estrictas

- **Nunca** modifiques archivos fuera de `src/content/articulos/`.
- **Nunca** escribas HTML, CSS o plantillas de Astro desde esta skill.
- **Nunca** cambies `draft: true` a `draft: false` por tu cuenta.
- **Nunca** ejecutes `git push` ni despliegues automáticamente.

## Recordatorio del flujo editorial para el autor

Al entregar el borrador, recuerda brevemente al autor los pasos siguientes:

1. Copiar las imágenes locales (por ejemplo `hero.webp`) dentro de `src/content/articulos/YYYY-MM-DD-<slug-ascii>/`.
2. Revisar el texto, `authorTakeaway` y las fuentes en vista previa local con `npm run dev` (en desarrollo se muestran los borradores).
3. Cambiar `draft: true` a `draft: false` cuando esté listo para publicar.
4. Ejecutar `npm run verify` y, si pasa sin errores, publicar con `git push origin main`.

## Siguiente paso automático: hilo de X

Al terminar de crear un borrador o artículo, activa también la skill local `.gemini/skills/tendenciasia-tweets/SKILL.md` para entregar el hilo de 2 tweets listo para copiar.
