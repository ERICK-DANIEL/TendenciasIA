---
title: "Temas personalizados en Antigravity: guía con /theme"
description: "Cómo crear y aplicar temas propios en Google Antigravity con /theme: paletas, sintaxis Prism y fondos para Home y Chat en plugins locales."
pubDate: 2026-12-19T18:36:35-06:00
category: herramientas
tags:
  - antigravity
  - google
  - temas
  - personalizacion
  - plugins
heroImage: ./hero.webp
heroImageAlt: "Vista de inicio de Google Antigravity con un tema oscuro personalizado y fondo de medusas bioluminiscentes en tonos azul y rosa"
heroImageCredit: "Documentación oficial de Google Antigravity"
heroImageCreditUrl: "https://antigravity.google/docs/themes/"
authorTakeaway: "El sistema de temas de Antigravity destaca por lo pragmático: en lugar de obligarte a pelear con hojas de estilo, empaqueta colores, sintaxis y fondos en un plugin JSONC que puedes pedir directamente con /theme. Ideal para diferenciar entornos o simplemente disfrutar más la app de escritorio."
sources:
  - label: "Custom themes — Documentación oficial de Google Antigravity"
    url: "https://antigravity.google/docs/themes/"
draft: false
---

Desde **Antigravity App v2.42.0**, la aplicación de escritorio permite personalizar por completo su apariencia mediante **plugins de temas**. Cada tema puede definir paletas en modo claro u oscuro, sobrescribir el resaltado de sintaxis de **Prism** y añadir fondos visuales opcionales —incluyendo imágenes raster o **SVG animados con CSS**— tanto para la pantalla de inicio (**Home**) como para las conversaciones (**Chat**).

En las capturas de este artículo se aprecian dos ejemplos reales aplicados en la vista de inicio: arriba, un tema oscuro con medusas bioluminiscentes en tonos cian y magenta; abajo, una variante de fantasía oscura con un dragón frente a una catedral gótica bajo la luna.

![Vista de inicio de Google Antigravity con un tema oscuro personalizado y fondo de un dragón exhalando fuego frente a una catedral gótica](./tema-dragon.webp)
*Fuente de ambas capturas: documentación oficial de [Google Antigravity](https://antigravity.google/docs/themes/).*

## Crear un tema en segundos con `/theme`

No hace falta escribir archivos de configuración a mano. Antigravity integra el comando `/theme` para que el propio agente diseñe, genere y empaquete el plugin por ti:

1. Abre una conversación en la **Antigravity App** y escribe `/theme`.
2. Describe el estilo que buscas: modo (`dark`, `light` o ambos), sensación de color, contraste y si quieres fondos para **Home**, **Chat** o ambos. Por ejemplo, puedes partir de una referencia visual, colores de marca o una descripción breve como *«lluvia nocturna en Kioto con luces ámbar cálidas y lluvia animada»*.
3. El agente genera la estructura del plugin en tu equipo y devuelve un enlace directo para abrirlo.
4. En el enlace del plugin (o desde **Plugins > Installed**), ubica la tarjeta del tema bajo **Themes** y pulsa **Apply**.

> Los archivos del plugin se recargan automáticamente cuando los editas, pero Antigravity nunca cambia el tema activo por su cuenta. Puedes volver a `Default` o alternar entre presets en cualquier momento desde **Settings > Appearance > Preset**.

## Cómo se estructura un plugin de tema

Si prefieres ajustarlo manualmente o compartir tu propia colección, los temas se cargan desde plugins globales ubicados en `~/.gemini/config/plugins/`:

```text
~/.gemini/config/plugins/<nombre-del-plugin>/
  plugin.json               # { "name": "<nombre>", "description": "..." }
  themes/<id>.json          # JSONC (<= 64 KiB por archivo, hasta 32 por plugin)
  assets/<fondo>.svg        # o .webp, .png, .jpg / .jpeg referenciados por el tema
```

Un archivo `themes/<id>.json` admite comentarios y comas finales (**JSONC**). Su estructura mínima parte de tres colores semilla (`seeds`) que derivan el resto de la interfaz:

```json
{
  "id": "medusas-nocturnas",
  "label": "Medusas Nocturnas",
  "mode": "dark",
  "seeds": {
    "background": "#070c10",
    "foreground": "#e6edf3",
    "primary": "#56c7d8"
  },
  "syntax": {
    "comment": "#6e8592",
    "keyword": "#e394c4"
  },
  "wallpapers": {
    "home": {
      "src": "assets/medusas.webp",
      "rendering": "auto",
      "opacity": 1
    }
  }
}
```

## Claves de color, contraste y fondos

La documentación y el esquema interno de temas separan con claridad las capas que puedes controlar:

| Sección | Qué controla | Reglas principales |
| --- | --- | --- |
| **`seeds` principales** | `background`, `foreground`, `primary`, `primaryForeground`, `codeForeground` | Hexadecimales opacos (`#rgb` o `#rrggbb`); valores con alfa se descartan |
| **`seeds` extra** | `sidebar`, `card`, `homeGlow`, `border`, `cardBorder`, `link`, `success`, `warning`, `error` y variantes `*Strong` | Aceptan transparencia (`#rrggbbaa`) para bordes finos y brillos |
| **`syntax`** | Tokens de Prism (`comment`, `keyword`, `string`, `function`, `className`, `number`, `operator`, entre otros) | Se recomienda mantener contraste WCAG AA (`>= 4.5:1` en texto base y `>= 3:1` en acentos y comentarios) |
| **`wallpapers`** | Superficies opcionales `home`, `chat` y `chatColumn` | `rendering` (`auto` o `pixelated`) y `opacity` en el rango `(0, 1]` |

### Límites y comportamiento de los fondos (`wallpapers`)

- **Formatos admitidos:** `.svg` (máximo **512 KiB**, UTF-8 válido sin DTD interno, renderizado de forma segura sin scripts ni recursos externos) y imágenes `.webp` (incluso animadas), `.png`, `.jpg` o `.jpeg` (máximo **4 MiB**). El formato `.gif` no está soportado.
- **Animaciones en SVG:** los `@keyframes` de CSS y `@media (prefers-reduced-motion: reduce)` funcionan de forma nativa.
- **Home:** el fondo cubre la vista centrado (`object-cover`) con un degradado vertical hacia `background`; mientras está activo, oculta el logotipo de marca de agua y muestra el saludo en una cápsula translúcida centrada sobre el compositor.
- **Chat y `chatColumn`:** `chat` ocupa todo el panel de conversación y `chatColumn` se alinea con la columna de lectura. El modo de contraste fuerte (**Strong contrast**) añade un velo del `55%` del color `background` para priorizar la legibilidad.

## Presets integrados y nombres reservados

Los plugins no pueden sobrescribir las etiquetas reservadas de los temas que Antigravity ya trae de fábrica:

- **Ambos modos:** `Default`, `Catppuccin`, `Everforest`, `Gruvbox Material`.
- **Claro:** `Default Light`, `Legacy Light`, `One Light`, `Solarized Light`.
- **Oscuro:** `Default Dark`, `Legacy Dark`, `Dracula`, `Monokai`, `Nord`, `One Dark Pro`, `Solarized Dark`, `Tokyo Night`, `Vesper`.

Al elegir un nombre propio para `label` (un tema claro y otro oscuro pueden compartir el mismo `label` para emparejarse), tu preset aparecerá limpio en la lista de **Appearance > Preset**.
