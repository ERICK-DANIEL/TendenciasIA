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
- Establece siempre `draft: true` en el frontmatter.
- Referencia la imagen de portada aportada por el autor mediante ruta relativa local (`heroImage: ./hero.webp` o el nombre exacto del archivo que el autor coloque en la carpeta), redacta `heroImageAlt` para accesibilidad (no se imprime como pie de foto) y añade `heroImageCredit` (y `heroImageCreditUrl` opcional) indicando únicamente la fuente de donde se obtuvo la imagen.
- Incluye siempre `authorTakeaway` (40–400 caracteres) como borrador para que el autor lo revise y ajuste con su postura final.
- Incluye al menos una entrada verificable en `sources[]` usando únicamente URLs `http://` o `https://` reales aportadas o verificadas en la sesión. Nunca inventes enlaces ni cifras.

## Reglas de formato y gráficos bajo demanda

- Redacta en **Markdown puro** (sin HTML crudo, sin `<script>`, sin `<iframe>`, sin JSX ni componentes MDX). Para citas destacadas usa citas Markdown estándar (`>`), con **máximo una cita/tarjeta destacada por artículo**.
- **Tablas legibles sin scroll:** usa **máximo 3–4 columnas** por tabla; cualquier dato idéntico en todas las filas (por ejemplo ventana de contexto o IDs) colócalo en una frase introductoria o nota al pie en lugar de añadir columnas anchas.
- **Imágenes:** nunca generes imágenes raster con herramientas de IA. Las imágenes las aporta manualmente el autor dentro de la carpeta del artículo (manteniendo cada archivo fuente por debajo de `1.5 MB`, objetivo `<= 500 KB`).
- **Gráficos `vega-lite` (solo bajo petición explícita):** incluye un bloque cercado ```` ```vega-lite ```` únicamente cuando el autor lo solicite expresamente y proporcione los datos.
  - Usa siempre datos locales en `spec.data.values` (nunca `data.url`).
  - Proporciona un objeto JSON válido con `alt` obligatorio en español, `spec` válido y `title` / `caption` opcionales.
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
