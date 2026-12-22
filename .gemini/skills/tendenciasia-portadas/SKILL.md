---
name: tendenciasia-portadas
description: >-
  Dirige y genera portadas editoriales artísticas (hero.webp, 1200x630) para
  artículos de tendenciasia.dev. Cada portada adopta una corriente gráfica,
  paleta, textura y composición propias del tema para evitar plantillas repetitivas.
---

# Skill local de dirección de arte y portadas para TendenciasIA (`tendenciasia.dev`)

Usa esta skill cada vez que necesites crear o rehacer la imagen de portada (`hero.webp`) de un artículo en `src/content/articulos/`.

## Principio rector: cartel editorial, nunca diapositiva corporativa

Cada portada debe sentirse como una **pieza gráfica independiente de revista editorial** (al nivel visual de *Wired*, *The Verge*, *Pentagram* o carteles suizos/risográficos), capaz de detener el scroll en X y en la portada del blog.

- **Prohibido repetir la misma plantilla:** antes de diseñar, revisa las 2 o 3 portadas más recientes en `src/content/articulos/` para no repetir paleta, textura ni distribución.
- **Prohibidos los clichés genéricos de IA:** evita escudos brillantes de ciberseguridad, candados de neón, cerebros azules flotantes, lluvia verde tipo Matrix, degradados SaaS lisos y la fórmula gastada de "texto alineado a la izquierda + ícono 3D flotando a la derecha".
- **El tema dicta la forma y el color:** traduce la idea central del artículo en una metáfora visual concreta, con materiales táctiles (grano de papel, semitonos, tinta impresa, sobreimpresión, marcas de registro, recortes, planos técnicos o cortes transversales).

## Repertorio de lenguajes gráficos (rota según la historia)

Elige **un lenguaje distinto** que encaje con el tono emocional del artículo (polémica, lanzamiento técnico, ciencia, hardware, código abierto, seguridad, mercado):

1. **Risografía y zine editorial:** papel crema o hueso con textura, tramas *halftone*, sobreimpresión de 2–3 tintas planas, tachaduras expresivas, cinta adhesiva o recortes tipo collage (ideal para polémicas, debates culturales o movimientos comunitarios).
2. **Serigrafía brutalista y póster técnico:** fondo de papel carbón o grafito con grano fino, tipografía condensada de gran impacto, una sola tinta protagonista (carmín, ámbar, verde ácido o cobalto), diagramas esquemáticos, marcas de registro (`+`) y sellos técnicos (ideal para lenguajes, compiladores, herramientas de sistemas).
3. **Corte radiográfico / cianotipo editorial:** estética de disección o escáner sobre película oscura o azul Prusia, donde un haz de luz contrastante abre una "caja negra" para revelar capas internas, circuitos o estructuras geométricas (ideal para ciberseguridad, análisis binario, ingeniería inversa o hardware).
4. **Cartel suizo / Bauhaus geométrico:** composición asimétrica con bloques cromáticos audaces, cuñas diagonales, retículas visibles y tipografía monumental en tensión espacial (ideal para modelos fundacionales, arquitectura o comparativas de industria).
5. **Grabado editorial / linograbado contemporáneo:** alto contraste de tinta tallada a mano con imperfecciones orgánicas y un acento cromático vibrante sobre papel texturizado (ideal para ensayos, ciencia teórica, ética o análisis profundos).
6. **Manual industrial / telemetría retro:** cuadrículas de osciloscopio, leyendas serigrafiadas, tonos ocre/fósforo/grafito y estética de instrumento científico o placa de laboratorio (ideal para robótica, chips, física o benchmarks duros).

## Reglas de composición y tipografía

- **Sangre completa (*full-bleed*):** sin marcos negros externos ni tarjetas flotantes repetitivas.
- **Texto breve, intencional y 100% legible:** si la portada lleva texto, usa solo el nombre principal y 1–3 microetiquetas editoriales cortas (como año, dato clave o concepto en 2–3 palabras). Evita párrafos o subtítulos largos que puedan deformarse al generarse.
- **Ortografía verificada:** inspecciona siempre la imagen generada antes de guardarla como `hero.webp`. Si tiene una sola letra mal escrita, un artefacto raro o se ve genérica, regenérala antes de entregar.

## Flujo técnico obligatorio

1. Define en 3 líneas la **metáfora visual**, el **lenguaje gráfico**, la **paleta** (máximo 3–4 colores con alto contraste) y la **composición** específica del artículo.
2. Genera la ilustración en proporción `16:9` con el subagente `image-generator` usando un brief visual detallado (medio físico, grano/textura, paleta exacta, distribución asimétrica y texto mínimo exacto).
3. Abre y revisa la imagen generada con `read_file` para comprobar calidad artística, impacto visual y ortografía exacta.
4. Optimiza y recorta a `1200×630` en formato WebP (`<= 200 KB`, objetivo `40–140 KB`) con `sharp` dentro de `src/content/articulos/YYYY-MM-DD-<slug-ascii>/hero.webp`.
5. Actualiza `heroImageAlt` (30–120 caracteres, sin prefijos genéricos como `"Imagen de..."` o `"Ilustración de..."`) describiendo fielmente la obra final y conserva `heroImageCredit: "Ilustración editorial generada para TendenciasIA"`.
