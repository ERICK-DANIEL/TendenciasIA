---
name: tendenciasia-tweets
description: >-
  Redacta un hilo de 2 tweets listo para copiar en X cada vez que se crea o
  publica un artículo en tendenciasia.dev (primero con gancho e imagen, segundo
  con contexto adicional y enlace al artículo en tendenciasia.dev), respetando
  el límite de 280 caracteres ponderados para cuentas gratuitas.
---

# Skill local de tweets para TendenciasIA (`tendenciasia.dev`)

Usa esta skill **automáticamente cada vez que crees o actualices un artículo** en `src/content/articulos/`, ya que el autor publica el artículo junto con un hilo de 2 tweets en X.

## Límites técnicos verificados (cuenta gratuita de X)

- **Máximo por tweet:** **280 caracteres ponderados** (no 140; X amplió el límite a 280).
- **URLs (`t.co`):** cada enlace cuenta como **23 caracteres**, sin importar su largo real.
- **Emojis:** cada emoji cuenta como **2 caracteres ponderados**.
- **Imágenes adjuntas:** no descuentan caracteres.
- **Margen de seguridad:** apunta idealmente a **200–270 caracteres ponderados** por tweet y verifica siempre el conteo antes de entregarlos.

## Estructura obligatoria: hilo de 2 tweets

### Tweet 1 (Gancho + imagen)
- **Propósito:** captar atención, resumir lo esencial y generar interacción (respuestas, *bookmarks* o *reposts*).
- **Imagen:** recuerda brevemente al autor adjuntar la imagen (portada o captura clave) manualmente al publicar.
- **Contenido:**
  - Gancho claro y directo en la primera línea (dato llamativo, problema real o novedad concreta).
  - 1 o 2 frases cortas con lo esencial sin jerga innecesaria.
  - Cierre opcional con pregunta breve o invitación natural a opinar/probarlo.
- **Sin enlaces externos** en el Tweet 1 para no restar alcance ni distraer de la imagen.

### Tweet 2 (Contexto extra + enlace al artículo)
- **Propósito:** responder al Tweet 1 con los detalles que no cupieron arriba y dirigir tráfico al artículo.
- **Contenido:**
  - Contexto adicional breve (requisitos, precios, límites, disponibilidad o cómo se usa).
  - **Enlace por defecto:** usa siempre el enlace corto del artículo en TendenciasIA (`https://tendenciasia.dev/x/<slug>`), que redirige a `/articulos/<slug>/?utm_source=x&utm_medium=social`.
  - Solo usa el enlace de la fuente externa original si el autor lo pide expresamente.

## Tono y estilo

- **Puntual y amigable:** natural, cercano y directo; evita tono corporativo o de nota de prensa.
- **Entendible para todos:** debe sonar claro para personas no técnicas sin perder precisión para desarrolladores (si usas un término técnico como JSONC, MCP o API, déjalo implícito en contexto o explícalo en 2–3 palabras).
- **Emojis:** úsalos **solo cuando sean indispensables** (0 a 2 por tweet máximo; nunca decorar cada línea).
- **Hashtags:** no los incluyas salvo que el autor los pida expresamente.
- **Exactitud:** no inventes cifras, fechas ni enlaces; todo dato debe salir del artículo o de `sources[]`.

## Formato de entrega (listo para copiar)

Entrega siempre cada tweet en su propio bloque de código de texto plano para copiarlo con un clic, seguido del conteo estimado de caracteres ponderados (incluyendo la regla de 23 caracteres por URL y 2 por emoji).

Ejemplo de salida:

```markdown
**Tweet 1** *(adjuntar imagen)* — `XXX/280 caracteres`
```text
<texto listo para copiar>
```

**Tweet 2** *(responder al Tweet 1)* — `XXX/280 caracteres ponderados`
```text
<contexto adicional y enlace https://tendenciasia.dev/x/<slug> listo para copiar>
```
```

## Restricciones

- **No** modifiques archivos del repositorio ni publiques en X por tu cuenta: esta skill solo genera el texto listo para copiar.
- Mantén siempre el conteo dentro de **280 caracteres ponderados** por tweet.
