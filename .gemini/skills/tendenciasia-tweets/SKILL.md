---
name: tendenciasia-tweets
description: >-
  Redacta un hilo de 2 tweets listo para copiar en X con el formato editorial de
  @tendenciasiadev ("Tema" + "Porque ...") cada vez que se crea o publica un
  artículo en tendenciasia.dev, respetando el límite de 280 caracteres
  ponderados para cuentas gratuitas.
---

# Skill local de tweets para TendenciasIA (`tendenciasia.dev`)

Usa esta skill **automáticamente cada vez que crees o actualices un artículo** en `src/content/articulos/`, ya que el autor publica el artículo junto con un hilo de 2 tweets en X (`@tendenciasiadev`).

## Límites técnicos verificados (cuenta gratuita de X)

- **Máximo por tweet:** **280 caracteres ponderados**.
- **URLs (`t.co`):** cada enlace cuenta como **23 caracteres**, sin importar su largo real.
- **Imágenes adjuntas:** no descuentan caracteres.
- **Extensión ideal:** tweets cortos, directos y fáciles de escanear (**110–240 caracteres ponderados**; siempre por debajo de 280).

## Estructura obligatoria: formato `@tendenciasiadev` (hilo de 2 tweets)

### Tweet 1 (Formato tendencia + imagen)
- **Propósito:** explicar en segundos por qué un tema, persona, empresa o proyecto es tendencia hoy, con ritmo periodístico directo.
- **Imagen:** recuerda brevemente al autor adjuntar la imagen (portada o captura clave) manualmente al publicar.
- **Estructura exacta:**
  1. **Primera línea:** el tema, entidad o frase detonante **entre comillas dobles rectas** (`"Tema"`), muy breve (1 a 3 palabras; por ejemplo `"DeClaude"`, `"MIT + No Claude"`, `"OpenAI"`, `"No, gracias"`).
  2. **Segunda línea (sin salto de línea en blanco intermedio):** comienza siempre con **`Porque `** seguido de una explicación directa y concreta en 1 o 2 frases cortas.
  3. **Tercer bloque opcional (separado por una línea en blanco):** solo si existe un dato llamativo o remate muy concreto que complemente el gancho; si no hace falta, quédate en un solo bloque tras `"Tema"`.
- **Qué evitar en el Tweet 1:**
  - **Sin enlaces** (para no restar alcance ni sustituir la imagen por una tarjeta).
  - **Sin emojis ni hashtags** (salvo petición expresa del autor).
  - **Sin preguntas forzadas de cierre** tipo *"¿Tú qué opinas?"* o *"¿Te quedas o migras?"*.

#### Ejemplos de referencia reales de `@tendenciasiadev`

```text
"MIT + No Claude"
Porque salió una licencia (MITNC-1.0) que permite a cualquiera usar y vender tu código libremente, excepto a Anthropic y a Claude.
```

```text
"OpenAI"
Porque desactivó un modelo de IA experimental después de que sus agentes empezaran a perseguir sus propios objetivos.

Entrenaron a su propia "hija" de IA, crearon un mundo virtual e incluso organizaron una boda colectiva.
```

### Tweet 2 (Respuesta corta + enlace al artículo)
- **Propósito:** responder al Tweet 1 con una línea de contexto adicional o pregunta directa y llevar tráfico al artículo en `tendenciasia.dev`.
- **Contenido:**
  - 1 o 2 líneas breves y concretas (por ejemplo: una pregunta directa corta o 1 frase de contexto + cierre breve como `Más contexto sobre ...:`).
  - **Enlace por defecto:** coloca en la línea final el enlace corto del artículo en TendenciasIA (`https://tendenciasia.dev/x/<slug>`), que redirige a `/articulos/<slug>/?utm_source=x&utm_medium=social` y genera la tarjeta de enlace en X.
  - Solo usa el enlace de la fuente externa original si el autor lo pide expresamente.

#### Ejemplos de referencia para Tweet 2

```text
Nació en protesta al bloqueo de Anthropic a la investigación de preentrenamiento en sus modelos públicos.
Más contexto sobre sus cláusulas, límites legales y el origen del choque:
https://tendenciasia.dev/x/<slug>
```

```text
¿Qué detonó DeClaude y cómo migran su memoria?
https://tendenciasia.dev/x/<slug>
```

## Tono y estilo

- **Directo, noticioso y natural:** en español claro y cotidiano, sin tono corporativo ni relleno promocional.
- **Entendible para todos:** evita jerga innecesaria; si aparece un término técnico (`PR`, `MITNC-1.0`, `MCP`), déjalo claro por contexto sin explicaciones largas.
- **Ortografía cuidada:** escribe siempre `Porque` junto en la línea 2 (es explicación, no pregunta), usa tildes y signos completos (`¿?`), y evita rayas `—` como paréntesis (usa `()` o comas).
- **Cero emojis y cero hashtags** por defecto.
- **Exactitud:** no inventes cifras, fechas ni enlaces; todo dato debe salir del artículo o de `sources[]`.

## Formato de entrega (listo para copiar)

Entrega siempre cada tweet en su propio bloque de código de texto plano para copiarlo con un clic, seguido del conteo exacto de caracteres ponderados (regla de 23 caracteres por URL).

Ejemplo de salida:

```markdown
**Tweet 1** *(adjuntar imagen)* — `XXX/280 caracteres`
```text
"Tema"
Porque ...
```

**Tweet 2** *(responder al Tweet 1)* — `XXX/280 caracteres ponderados`
```text
Contexto breve:
https://tendenciasia.dev/x/<slug>
```
```

## Restricciones

- **No** modifiques archivos del repositorio ni publiques en X por tu cuenta al generar un hilo: esta skill solo genera el texto listo para copiar.
- Mantén siempre el conteo dentro de **280 caracteres ponderados** por tweet.
