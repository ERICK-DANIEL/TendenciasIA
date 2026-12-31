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
- Genera la portada `hero.webp` siguiendo `.gemini/skills/tendenciasia-portadas/SKILL.md` (o referencia la imagen local que el autor aporte) mediante ruta relativa (`heroImage: ./hero.webp`), redacta `heroImageAlt` para accesibilidad (no se imprime como pie de foto) y añade `heroImageCredit` (y `heroImageCreditUrl` opcional).
- Incluye siempre `authorTakeaway` (40–400 caracteres) como borrador para que el autor lo revise y ajuste con su postura final.
- Incluye al menos una entrada verificable en `sources[]` usando únicamente URLs `http://` o `https://` reales aportadas o verificadas en la sesión. Nunca inventes enlaces ni cifras.

## Reglas de SEO, accesibilidad, rendimiento y GEO (obligatorio)

Para mantener **100/100/100/100** en PageSpeed Insights / Lighthouse (Rendimiento, Accesibilidad, Prácticas recomendadas y SEO) y evitar advertencias en `seomator`:

- **`title` (título y `<h1>`):** apunta a **35–45 caracteres** (máximo 58 caracteres). Mantenerlo hasta 45 caracteres permite que el `<title>` completo (`{title} | TendenciasIA`) quede en 50–60 caracteres (<= 580 px en Google), evitando truncamiento y evitando que `<title>` y `<h1>` sean idénticos. Coloca el tema o entidad principal al inicio. **Lenguaje cercano sin tecnicismos innecesarios:** evita nombres de licencias, abreviaturas técnicas, protocolos o unidades rebuscadas (por ejemplo `Apache 2.0`, `WebAssembly`, `INT4` o `MiB` en lugar de `MB`) salvo que sean el tema central del artículo.
- **`description` (meta descripción / miniresumen):** apunta a **100–135 caracteres** (máximo ~140 para no superar los ~920 px en SERP; el esquema valida 40–160). **Prioriza claridad y sencillez sobre rellenar caracteres:** no metas tecnicismos, licencias ni detalles internos (`Apache 2.0`, `WebAssembly`, `MiB`, nombres de arquitecturas) solo para alcanzar longitud; usa lenguaje cotidiano comprensible para cualquier lector (por ejemplo `MB` en lugar de `MiB`, salvo que el dato exacto sea indispensable). Ejemplo preferido: *"Telegram libera tinyasr, un modelo de reconocimiento de voz local en 75 idiomas de tan solo 34 MB de espacio."* en lugar de *"Telegram libera tinyasr bajo Apache 2.0: reconocimiento de voz local en 75 idiomas, paquetes de 34 MiB y soporte WebAssembly."*
- **`heroImageAlt` y texto `alt` de imágenes en el cuerpo:** entre **30 y 120 caracteres** (nunca superes 125 caracteres). Describe directamente lo que muestra la imagen **sin prefijos genéricos** como `"Imagen de..."`, `"Foto de..."`, `"Banner de..."`, `"Captura de..."`, `"Logo de..."` o `"Icono de..."`. Toda imagen insertada en el Markdown (`![alt](./archivo.webp)`) debe llevar `alt` descriptivo no vacío.
- **Slug de carpeta (`YYYY-MM-DD-<slug-ascii>`):** breve (3–6 palabras clave), descriptivo y sin palabras vacías innecesarias.
- **Encabezados (`##` y `###`):** concisos y claros (**10–70 caracteres**), sin saltar niveles (`##` → `###`) y **nunca uses `#` (`<h1>`)** dentro del Markdown porque el título del frontmatter ya genera el único `<h1>` de la página.
- **Extensión, DOM compacto y estructura para buscadores e IA:** escribe al menos **350 palabras** (objetivo 500–1,200 palabras) con párrafos directos y al menos una lista (`-` / `1.`) o tabla comparativa bien estructurada (máximo **3–4 columnas** e idealmente **<= 12 filas**; el compilador añade automáticamente `scope` y `<caption>` accesible a las tablas). Evita listas profundamente anidadas o tablas enormes que inflen el tamaño y profundidad del DOM en móvil.
- **Enlaces rastreables, HTTPS y texto descriptivo:** usa `https://` siempre que el destino lo soporte, nunca dejes enlaces vacíos ni URLs desnudas como ancla, y nunca uses textos genéricos como `"aquí"`, `"clic aquí"`, `"leer más"`, `"ver"` o `"enlace"`; describe el recurso enlazado.
- **Enlazado interno selectivo (solo cuando aporte contexto real):** antes de redactar, revisa los títulos y slugs de los artículos **ya publicados (`draft: false`)** en `src/content/articulos/`.
  - **No metas enlaces internos por costumbre en todos los artículos.** Si ningún artículo previo tiene relación temática directa (antecedente del mismo tema, misma familia de modelos/empresa, vulnerabilidad relacionada o comparativa relevante), **no pongas ninguno**; la plantilla ya muestra tarjetas de artículos relacionados al final.
  - Cuando sí aporte valor real al lector, añade solo **1 o 2 enlaces internos** en todo el texto (máximo 2, nunca más de 1 por párrafo y sin bloques artificiales de *"Lee también:"*).
  - Intégralos de forma natural dentro de la oración usando rutas relativas con barra final (`/articulos/<slug>/`) y texto ancla descriptivo.
  - **Nunca** enlaces a borradores (`draft: true`) ni modifiques artículos ya publicados para apuntar al borrador nuevo (rompería el aislamiento de borradores en `audit-dist` hasta que pase a `draft: false`).
- **Fuentes primarias y actualizaciones:** prioriza documentación oficial, anuncios primarios, artículos científicos (`arxiv.org`, `.edu`, `.gov`) o repositorios originales en `sources[]`. Cuando edites un artículo ya publicado, añade o actualiza `updatedDate`.

## Reglas de formato, variedad estructural y gráficos

- Redacta en **Markdown puro** (sin HTML crudo, sin `<script>`, sin `<iframe>`, sin JSX ni componentes MDX).
- **Puntuación natural en prosa (sin rayas `—` como paréntesis):** para incisos aclaratorios usa paréntesis `(...)` o comas en lugar de rayas (`—...—`). Reserva `—` únicamente como separador `Título — Fuente` en `sources[].label` cuando convenga.
- **Citas/tarjetas destacadas (`>`) solo cuando sean necesarias:** no coloques un `blockquote` por costumbre en cada artículo; úsalo únicamente para una cita textual clave o una advertencia indispensable (máximo uno por artículo).
- **Variedad estructural entre artículos:** evita repetir la misma plantilla en todas las notas. Alterna recursos según el tema: cronologías con `###`, tablas compactas de 2–3 columnas, esquemas o fragmentos en bloques de código, listas prácticas, gráficos `vega-lite` o tarjetas nativas de flujo (`flow`).
- **Bloques nativos de flujo (```` ```flow ````) con diseño variado según la idea:** no uses el mismo diseño en todos los artículos ni pongas un bloque `flow` por costumbre. Cuando realmente ayude a resumir un proceso, contraste o cifras clave (2 a 4 elementos), elige explícitamente `"variant"` según lo que necesites expresar y evita repetir la misma variante en artículos consecutivos:
  - `"pipeline"`: pista horizontal conectada con flechas `→` (ideal para ciclos cerrados, arquitecturas o flujos paso a paso).
  - `"timeline"`: línea temporal vertical con riel izquierdo y nodos (ideal para cronologías, lanzamientos o pasos secuenciales).
  - `"split"`: columnas abiertas separadas por una línea fina sin cajas (ideal para contrastar dos enfoques, roles humano vs. IA o antes vs. después).
  - `"metrics"`: franja tipográfica de cifras clave (ideal para destacar 2 a 4 datos grandes sin meter una gráfica innecesaria).
  - `"cards"`: tarjetas escalonadas translúcidas (resérvalo de forma ocasional para destacar bloques independientes).
  El plugin `src/lib/remark-editorial-flow.ts` compila cualquiera de estas variantes a HTML semántico con `0 KB` de JS y soporte automático claro/oscuro.
- **Tablas legibles sin scroll:** usa **máximo 3–4 columnas** por tabla; cualquier dato idéntico en todas las filas (por ejemplo ventana de contexto o IDs) colócalo en una frase introductoria o nota al pie en lugar de añadir columnas anchas.
- **Imágenes locales y dirección visual (nunca URLs remotas):** nunca enlaces imágenes externas (`https://...`) dentro del Markdown, ya que la CSP del sitio (`img-src 'self' data:`) las bloquea y provoca errores de consola en Lighthouse. Todas las imágenes viven dentro de la carpeta del artículo (cada archivo fuente por debajo de `1.5 MB`, objetivo `<= 500 KB`, ancho recomendado `<= 1200 px` y salida WebP `<= 200 KB`). Para añadir pie de foto o referencia a una imagen o gráfico, deja una línea en blanco tras `![alt](./archivo.webp)` y escribe el crédito en cursiva (`*Fuente o explicación...*`); el compilador lo convierte automáticamente en `<figure>` con su `<figcaption>` estilizado. Para crear o diseñar la portada `hero.webp`, lee y aplica siempre la skill local `.gemini/skills/tendenciasia-portadas/SKILL.md` (arte editorial único por artículo, nunca plantillas ni clichés SaaS).
- **Estilo claro, legible y negritas con moderación (prioridad editorial):** escribe para un lector curioso no especializado, no solo para ingenieros. Prioriza **qué hace, por qué importa y cómo se siente en la práctica** antes de entrar en detalles internos.
  - **Evita avalanchas de siglas, rutas de archivo o conjuntos de instrucciones:** no enumeres listas como `NEON, dotprod, i8mm, AVX-512 VNNI`, nombres de cabeceras (`.h`), flags oscuros o cadenas de acrónimos (`RNN-T`, `TDT`, `INT4`) dentro de un mismo párrafo o viñeta. Si un término técnico realmente aporta valor, explícalo en palabras sencillas (por ejemplo *"comprime el modelo para que apenas ocupe memoria"*) y deja los comandos o nombres técnicos precisos concentrados al final en una sección breve para quien quiera probarlo.
  - **Unidades amigables:** prefiere `MB` y `GB` en la prosa general (salvo que la precisión binaria `MiB`/`GiB` sea indispensable).
  - Mantén párrafos cortos (2–4 líneas) y usa **negritas** de forma limpia y sobria (encabezados de viñetas, nombres clave en tablas o un ancla puntual), nunca satures cada párrafo con múltiples frases en negrita.
- **Gráficos `vega-lite` adaptativos (solo cuando aporten valor real, máximo 1–2 por artículo):** no satures una nota con muchas gráficas; inclúyelas únicamente cuando la comparación visual diga más que un párrafo o tabla corta. Cuando uses ```` ```vega-lite ````:
  - **Omite `spec.background`** para que el compilador genere un SVG transparente sobre el contenedor adaptativo del sitio (`--chart-surface`).
  - Usa los tokens CSS semánticos definidos en `src/styles/tokens.css` (`var(--chart-surface)`, `var(--chart-ink)`, `var(--chart-ink-muted)`, `var(--chart-axis)`, `var(--chart-accent-1)`, `var(--chart-accent-1-stroke)`, `var(--chart-accent-1-soft)`, `var(--chart-accent-2)`, `var(--chart-accent-2-fill)`, `var(--chart-accent-2-stroke)`, `var(--chart-accent-2-soft)`, `var(--chart-neutral-1)`, `var(--chart-neutral-1-fill)`, `var(--chart-neutral-1-stroke)`, `var(--chart-neutral-1-soft)`, `var(--chart-neutral-2)`, `var(--chart-neutral-2-fill)`, `var(--chart-neutral-2-stroke)`, `var(--chart-neutral-2-soft)`) para garantizar contraste WCAG AA tanto en modo claro como en modo oscuro con un único SVG.
  - Prioriza el diseño editorial limpio sin cuadrícula interior (`grid: false`), ejes sobrios, marcadores geométricos diferenciados y etiquetas directas sobre puntos, extremos de curva o barras.
  - Usa siempre datos locales en `spec.data.values` (nunca `data.url`), limitando la densidad de puntos (`<= 50` recomendados) para mantener el SVG ligero y el DOM compacto.
  - Proporciona un objeto JSON válido con `alt` obligatorio y descriptivo en español (30–160 caracteres con el dato o tendencia principal), `spec` válido y `title` / `caption` opcionales.
  - Evita `width: "container"` (el compilador lo normaliza a `560 px`).
  - Verifica visualmente cada SVG compilado (renderizándolo a PNG en claro y oscuro) para asegurar que no haya etiquetas empalmadas ni títulos recortados antes de entregar el borrador.

## Restricciones estrictas

- **Nunca** modifiques archivos fuera de `src/content/articulos/`.
- **Nunca** escribas HTML, CSS o plantillas de Astro desde esta skill.
- **Nunca** cambies `draft: true` a `draft: false` por tu cuenta.
- **Nunca** ejecutes `git push` ni despliegues automáticamente.

## Recordatorio del flujo editorial para el autor

Al entregar el borrador, recuerda brevemente al autor los pasos siguientes:

1. Copiar las imágenes locales (por ejemplo `hero.webp`) dentro de `src/content/articulos/YYYY-MM-DD-<slug-ascii>/`.
2. Revisar el texto, `authorTakeaway` y las fuentes en vista previa local con `npm run dev` (en desarrollo se muestran los borradores).
3. Cambiar `draft: true` a `draft: false` cuando esté listo para publicar (si hay 1 o 2 artículos previos muy relacionados, ese es el momento opcional para añadir un enlace de vuelta hacia el nuevo artículo).
4. Ejecutar `npm run verify` y, si pasa sin errores, publicar con `git push origin main`.

## Siguiente paso automático: hilo de X

Al terminar de crear un borrador o artículo, activa también la skill local `.gemini/skills/tendenciasia-tweets/SKILL.md` para entregar el hilo de 2 tweets listo para copiar.
