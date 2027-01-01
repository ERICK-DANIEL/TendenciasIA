---
name: tendenciasia-portadas
description: >-
  Dirige y genera portadas editoriales verdaderamente artísticas (hero.webp, 1200x630)
  para artículos de tendenciasia.dev. Varía radicalmente el medio y estilo artístico
  en cada artículo (pintura, diorama táctil, acuarela, iluminación cinematográfica,
  ilustración editorial, collage, grabado, etc.) para crear imágenes memorables,
  estéticas y ligadas al tema sin repetir plantillas ni pósters planos con texto gigante.
---

# Skill local de dirección de arte y portadas para TendenciasIA (`tendenciasia.dev`)

Usa esta skill cada vez que necesites crear o rehacer la imagen de portada (`hero.webp`) de un artículo en `src/content/articulos/`.

## Principio rector: obra artística memorable, nunca una plantilla repetida

Cada portada debe ser una **pieza artística visualmente atractiva y distinta** que invite a mirar y traduzca la esencia del artículo en una escena o metáfora visual poderosa.

- **Prohibido repetir el mismo estilo o fórmula:** antes de diseñar, revisa las **3 a 5 portadas más recientes** en `src/content/articulos/` y asegúrate de cambiar de **medio artístico, iluminación, paleta y composición**. Si las portadas recientes fueron carteles planos o gráficos vectoriales, cambia a pintura, diorama táctil, fotografía editorial, acuarela o ilustración narrativa.
- **Rompe el vicio de la misma fórmula de póster plano:** evita repetir siempre el mismo cartel plano con marcas de corte, cruces de registro (`+`), bloques vectoriales rígidos o la misma tipografía condensada en la esquina superior izquierda.
- **Palabra clave obligatoria e integrada con arte:** toda portada **debe incluir la palabra o palabras clave principales del artículo** (1 a 3 palabras, por ejemplo el nombre del proyecto, modelo o concepto central) de forma **100 % legible**, pero **integrada artísticamente en el estilo de la obra** (esculpida en relieve, pintada a mano, impresa en tinta metálica, proyectada con luz, integrada en cristal o cerámica), variando su tipografía, material y ubicación en cada artículo.
- **Conexión directa e inmediata con el tema:** evita metáforas tan abstractas que parezcan de otro tema. Al ver la portada debe sentirse al instante de qué trata el artículo (diseño de interfaces, programación, audio, hardware, ciencia, etc.) con belleza visual y riqueza artística.
- **Prohibidos los clichés genéricos de IA:** evita cerebros azules brillantes, candados de neón, circuitos fluorescentes genéricos, lluvia tipo Matrix, degradados SaaS lisos o estética plástica de banco de imágenes.

## Repertorio amplio de estilos artísticos (rota de verdad en cada artículo)

Elige **un estilo radicalmente distinto** al de las portadas recientes, según la personalidad del tema:

1. **Pintura editorial en gouache u óleo moderno:** pinceladas visibles, luz cálida o dramática, color rico y narrativa poética (estilo *The New Yorker*, *It's Nice That* o pintura contemporánea). Ideal para creatividad, diseño, modelos generativos o ensayos culturales.
2. **Diorama artesanal / escultura táctil en papel recortado, arcilla o cerámica:** iluminación de estudio real, sombras suaves, profundidad física en capas y materiales palpables (papel algodón, madera, vidrio esmerilado, metal cepillado). Ideal para herramientas, ecosistemas, arquitectura o comparativas.
3. **Ilustración narrativa de línea clara (*ligne claire*) o novela gráfica europea:** trazos finos y elegantes, perspectiva arquitectónica rica y paletas armoniosas con mucho detalle escénico. Ideal para flujos de trabajo, agentes, software y sistemas complejos.
4. **Acuarela y tinta arquitectónica (*ink & wash*):** pigmentos que sangran con naturalidad sobre papel texturizado, lavados translúcidos y delicadeza orgánica. Ideal para ciencia, educación, investigación o historias humanas.
5. **Fotografía editorial / bodegón conceptual (*still life*):** iluminación cinematográfica, lentes macro, reflejos ópticos reales (prismas, vidrio dicroico, película analógica, objetos físicos cotidianos reinterpretados). Ideal para hardware, audio, fotografía, dispositivos o lanzamientos de producto.
6. **Grabado en madera (*ukiyo-e* contemporáneo) o linograbado artístico:** composición pictórica clásica con texturas talladas, olas, paisajes simbólicos y contrastes elegantes (sin convertirlo en un póster plano de texto). Ideal para debates de industria, código abierto o ensayos profundos.
7. **Pintura digital atmosférica / arte conceptual cinematográfico:** escala monumental, luz volumétrica, encuadres de cine y sensación de asombro. Ideal para hitos científicos, robótica, modelos de frontera o futuros tecnológicos.
8. **Collage surrealista de revista / técnica mixta:** combinación estética de recortes fotográficos, texturas de tela, pintura y objetos simbólicos con equilibrio artístico. Ideal para polémicas, cultura digital o tendencias de mercado.

## Reglas de composición y acabado

- **Sangre completa (*full-bleed*):** llena todo el lienzo `16:9` con la obra, sin marcos artificiales ni bordes vacíos.
- **Palabra clave clara, breve y sin errores:** incluye siempre la palabra o palabras clave centrales del artículo (máximo 1 a 3 palabras) con ortografía perfecta y alto contraste, adaptando su estilo tipográfico al medio artístico elegido. Evita párrafos largos o subtítulos que se deformen.
- **Revisión estética obligatoria:** inspecciona siempre la imagen generada con `read_file` antes de guardarla. Pregúntate con honestidad: *¿se ve verdaderamente artística y bonita a la vista? ¿Es claramente distinta a las últimas 3 portadas? ¿Se entiende al instante su relación con el artículo y la palabra clave está perfecta?* Si se ve plana, genérica, desconectada del tema o con errores de ortografía, regenérala antes de entregar.

## Flujo técnico obligatorio

1. Revisa las 3–5 portadas más recientes en `src/content/articulos/` y anota qué estilo y composición evitar repetir.
2. Define el **estilo artístico**, la **escena directamente conectada al tema**, la **palabra clave a integrar**, la **iluminación/paleta** y la **composición**.
3. Genera la obra en proporción `16:9` con el subagente `image-generator` usando un brief rico en dirección artística (medio pictórico o físico, iluminación, atmósfera, materiales, encuadre y detalle).
4. Abre y evalúa la imagen generada con `read_file` para verificar belleza visual, originalidad y ausencia de artefactos o texto deformado.
5. Optimiza y recorta a `1200×630` en formato WebP (`<= 200 KB`, objetivo `40–140 KB`) con `sharp` dentro de `src/content/articulos/YYYY-MM-DD-<slug-ascii>/hero.webp`.
6. Actualiza `heroImageAlt` (30–120 caracteres, sin prefijos genéricos como `"Imagen de..."` o `"Ilustración de..."`) describiendo fielmente la obra final y conserva `heroImageCredit: "Ilustración editorial generada para TendenciasIA"`.
