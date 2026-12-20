---
title: "Rustyard: tienda de apps en Rust con MCP"
description: "Tienda y gestor CLI open source con 530 apps gratuitas en Rust para Windows, macOS y Linux, escáner oxidize y servidor MCP."
pubDate: 2026-12-19T18:40:23-06:00
category: herramientas
tags:
  - rust
  - rustyard
  - mcp
  - herramientas
  - open-source
heroImage: ./hero.webp
heroImageAlt: "Portada oscura de rustyard.store con buscador de alternativas en Rust y panel de 530 apps populares"
heroImageCredit: "rustyard.store"
heroImageCreditUrl: "https://rustyard.store/"
authorTakeaway: "Rustyard convierte la migración a herramientas en Rust en algo práctico y reversible: en lugar de recordar decenas de binarios y repositorios, centraliza su búsqueda, te dice qué funciones aún faltan y ofrece un servidor MCP para que tus agentes consulten el catálogo sin instalar nada por su cuenta."
sources:
  - label: "Sitio oficial de Rustyard"
    url: "https://rustyard.store/"
  - label: "Repositorio oficial rustyardorg/rustyard en GitHub"
    url: "https://github.com/rustyardorg/rustyard"
  - label: "Lanzamientos y binarios en GitHub Releases"
    url: "https://github.com/rustyardorg/rustyard/releases"
draft: false
---

**Rustyard** ([rustyard.store](https://rustyard.store/)) es una tienda de aplicaciones y gestor CLI gratuito, nativo y de código abierto (licencia **MIT**) enfocado en software escrito en **Rust**. Disponible para **Windows, macOS y Linux** (en arquitecturas x64 y ARM64), su promesa aparece en grande nada más entrar al sitio: *«There's a Rust alternative for that»*.

En lugar de obligarte a rastrear repositorios dispersos, el catálogo —que reúne **530 aplicaciones gratuitas** y superaba las **640 estrellas en GitHub** al momento de la captura de portada— funciona como un buscador inverso: escribes el programa que ya usas (por ejemplo `VS Code`, `grep` o `Flake8`) y te muestra equivalentes escritos en Rust junto con notas sobre qué capacidades conservan y cuáles todavía les faltan.

## Qué apps encuentras dentro de Rustyard

En la portada de la tienda destaca un bloque llamado **Popular picks today** con selecciones como **Tauri** (para Electron), **Deno** (para Node.js), **Ruff** (para Flake8), **AASB Corpus** (datos) y **HadesHelm** (productividad), además de **Bun** (aunque conviene aclarar que el núcleo de Bun está escrito principalmente en Zig y no en Rust).

Más allá de las destacadas del día, el directorio cubre desde reemplazos clásicos de terminal hasta editores gráficos y herramientas de Python. El siguiente mapa visual agrupa once ejemplos concretos verificados dentro de la plataforma:

```vega-lite
{
  "title": "Mapa visual de reemplazos en Rustyard",
  "caption": "Once ejemplos representativos agrupados en cuatro categorías verificadas en rustyard.store.",
  "alt": "Mapa colorido de once reemplazos en Rustyard: Tauri, Deno, Ruff, uv, Zed, Lapce, ripgrep, bat, eza, fd y dust agrupados en cuatro categorías.",
  "spec": {
    "$schema": "https://vega.github.io/schema/vega-lite/v5.json",
    "width": 600,
    "height": 418,
    "autosize": { "type": "none" },
    "padding": { "top": 112, "right": 16, "bottom": 16, "left": 16 },
    "background": "#ffffff",
    "title": {
      "text": "Ejemplos de alternativas disponibles en Rustyard",
      "subtitle": "Equivalentes en Rust verificados en rustyard.store",
      "subtitleColor": "#475569",
      "subtitleFontSize": 12.5,
      "subtitlePadding": 5,
      "fontSize": 17,
      "fontWeight": 700,
      "color": "#0f172a",
      "anchor": "start",
      "offset": 18
    },
    "data": {
      "values": [
        { "row": 1, "legacy": "Electron", "rust": "Tauri", "category": "Escritorio y JS", "color": "#0f766e", "tint": "#ecfdf5", "role": "Apps de escritorio ligeras" },
        { "row": 2, "legacy": "Node.js", "rust": "Deno", "category": "Escritorio y JS", "color": "#0f766e", "tint": "#ecfdf5", "role": "Runtime JS / TS seguro" },
        { "row": 3, "legacy": "Flake8", "rust": "Ruff", "category": "Python y datos", "color": "#0369a1", "tint": "#eff6ff", "role": "Linter y formateador veloz" },
        { "row": 4, "legacy": "pip", "rust": "uv", "category": "Python y datos", "color": "#0369a1", "tint": "#eff6ff", "role": "Gestor de paquetes Python" },
        { "row": 5, "legacy": "VS Code", "rust": "Zed", "category": "Editores", "color": "#6d28d9", "tint": "#f5f3ff", "role": "Editor acelerado por GPU" },
        { "row": 6, "legacy": "VS Code", "rust": "Lapce", "category": "Editores", "color": "#6d28d9", "tint": "#f5f3ff", "role": "Editor nativo en Rust" },
        { "row": 7, "legacy": "grep", "rust": "ripgrep", "category": "Terminal CLI", "color": "#b43b0e", "tint": "#fff7ed", "role": "Búsqueda de texto en repos" },
        { "row": 8, "legacy": "cat", "rust": "bat", "category": "Terminal CLI", "color": "#b43b0e", "tint": "#fff7ed", "role": "Lectura con sintaxis y git" },
        { "row": 9, "legacy": "ls", "rust": "eza", "category": "Terminal CLI", "color": "#b43b0e", "tint": "#fff7ed", "role": "Listado moderno con color" },
        { "row": 10, "legacy": "find", "rust": "fd", "category": "Terminal CLI", "color": "#b43b0e", "tint": "#fff7ed", "role": "Búsqueda simple de archivos" },
        { "row": 11, "legacy": "du", "rust": "dust", "category": "Terminal CLI", "color": "#b43b0e", "tint": "#fff7ed", "role": "Uso de disco en árbol" }
      ]
    },
    "layer": [
      {
        "mark": { "type": "rect", "cornerRadius": 8, "height": 32 },
        "encoding": {
          "x": { "value": 0 },
          "x2": { "value": 600 },
          "y": { "field": "row", "type": "ordinal", "axis": null, "scale": { "paddingInner": 0.16, "paddingOuter": 0.08 } },
          "fill": { "field": "tint", "type": "nominal", "scale": null },
          "stroke": { "value": "#e2e8f0" },
          "strokeWidth": { "value": 0.8 }
        }
      },
      {
        "mark": { "type": "rect", "cornerRadius": 2.5, "height": 20 },
        "encoding": {
          "x": { "value": 7 },
          "x2": { "value": 12 },
          "y": { "field": "row", "type": "ordinal", "axis": null },
          "fill": { "field": "color", "type": "nominal", "scale": null }
        }
      },
      {
        "data": { "values": [{ "label": "HERRAMIENTA ACTUAL" }] },
        "mark": { "type": "text", "align": "center", "baseline": "bottom", "fontSize": 10, "fontWeight": 700, "color": "#475569" },
        "encoding": { "x": { "value": 94 }, "y": { "value": -8 }, "text": { "field": "label" } }
      },
      {
        "data": { "values": [{ "label": "EN RUSTYARD" }] },
        "mark": { "type": "text", "align": "center", "baseline": "bottom", "fontSize": 10, "fontWeight": 700, "color": "#475569" },
        "encoding": { "x": { "value": 294 }, "y": { "value": -8 }, "text": { "field": "label" } }
      },
      {
        "data": { "values": [{ "label": "QUÉ RESUELVE" }] },
        "mark": { "type": "text", "align": "left", "baseline": "bottom", "fontSize": 10, "fontWeight": 700, "color": "#475569" },
        "encoding": { "x": { "value": 378 }, "y": { "value": -8 }, "text": { "field": "label" } }
      },
      {
        "mark": { "type": "rule", "strokeWidth": 2 },
        "encoding": {
          "x": { "value": 170 },
          "x2": { "value": 218 },
          "y": { "field": "row", "type": "ordinal", "axis": null },
          "stroke": { "field": "color", "type": "nominal", "scale": null }
        }
      },
      {
        "mark": { "type": "point", "shape": "triangle-right", "filled": true, "size": 75, "opacity": 1 },
        "encoding": {
          "x": { "value": 220 },
          "y": { "field": "row", "type": "ordinal", "axis": null },
          "fill": {
            "field": "category",
            "type": "nominal",
            "scale": {
              "domain": ["Escritorio y JS", "Python y datos", "Editores", "Terminal CLI"],
              "range": ["#0f766e", "#0369a1", "#6d28d9", "#b43b0e"]
            },
            "legend": {
              "orient": "top",
              "direction": "horizontal",
              "symbolType": "circle",
              "symbolSize": 130,
              "symbolStrokeWidth": 0,
              "title": null,
              "labelFontSize": 12,
              "labelColor": "#0f172a",
              "columnPadding": 20,
              "offset": 28
            }
          }
        }
      },
      {
        "mark": { "type": "rect", "cornerRadius": 6, "height": 24 },
        "encoding": {
          "x": { "value": 22 },
          "x2": { "value": 164 },
          "y": { "field": "row", "type": "ordinal", "axis": null },
          "fill": { "value": "#ffffff" },
          "stroke": { "value": "#cbd5e1" },
          "strokeWidth": { "value": 1 }
        }
      },
      {
        "mark": { "type": "text", "align": "center", "baseline": "middle", "fontSize": 12.5, "fontWeight": 600, "color": "#0f172a" },
        "encoding": {
          "x": { "value": 93 },
          "y": { "field": "row", "type": "ordinal", "axis": null },
          "text": { "field": "legacy" }
        }
      },
      {
        "mark": { "type": "rect", "cornerRadius": 6, "height": 24 },
        "encoding": {
          "x": { "value": 230 },
          "x2": { "value": 358 },
          "y": { "field": "row", "type": "ordinal", "axis": null },
          "fill": { "field": "color", "type": "nominal", "scale": null }
        }
      },
      {
        "mark": { "type": "text", "align": "center", "baseline": "middle", "fontSize": 12.5, "fontWeight": 700, "color": "#ffffff" },
        "encoding": {
          "x": { "value": 294 },
          "y": { "field": "row", "type": "ordinal", "axis": null },
          "text": { "field": "rust" }
        }
      },
      {
        "mark": { "type": "text", "align": "left", "baseline": "middle", "fontSize": 12, "fontWeight": 500, "color": "#1e293b" },
        "encoding": {
          "x": { "value": 378 },
          "y": { "field": "row", "type": "ordinal", "axis": null },
          "text": { "field": "role" }
        }
      }
    ],
    "config": {
      "view": { "stroke": "transparent" }
    }
  }
}
```

## Cómo funciona `oxidize` y la gestión sin `sudo`

La función más distintiva de Rustyard es **`oxidize`**, un escáner local que revisa tu equipo (y tu `PATH`) para listar programas ya instalados que cuentan con un equivalente en Rust dentro del registro.

- **Sin privilegios de administrador:** las herramientas de línea de comandos se instalan en el espacio de usuario (por ejemplo `~/.local/bin` en Linux/macOS), verificando sumas de comprobación (**SHA-256**) antes de colocar el binario.
- **Reemplazos reversibles:** comandos como `rustyard replace` y `rustyard restore` permiten probar alias cotidianos (por ejemplo usar `eza` al escribir `ls`) y volver atrás en segundos.
- **Enfoque local y sin rastreo:** la aplicación de escritorio es nativa —no depende de Electron— y corre sin cuentas obligatorias, servicios en segundo plano ni telemetría.
- **Registro abierto:** cualquier persona puede proponer un nuevo proyecto en el [repositorio oficial de Rustyard](https://github.com/rustyardorg/rustyard) mediante un archivo **TOML** sencillo que después sigue automáticamente los lanzamientos de GitHub.

> Rustyard no se limita a recomendar software más rápido: cada ficha incluye notas explícitas sobre las funciones que la alternativa todavía no cubre respecto al programa original.

## Integración con agentes de IA mediante MCP

Como deja ver la pestaña **For agents** de su navegación, Rustyard incorpora soporte nativo para **MCP (Model Context Protocol)** en dos modalidades:

| Modalidad | Dirección / comando | Qué permite hacer |
| --- | --- | --- |
| **MCP local (`stdio`)** | `rustyard mcp` | Buscar apps, ejecutar `oxidize` e instalar o actualizar binarios siempre con tu aprobación |
| **MCP remoto (solo lectura)** | `https://api.rustyard.store/mcp` | Consultar el catálogo y comparar alternativas desde asistentes web sin acceso al sistema local |

Para conectarlo en **Claude Code**, por ejemplo, basta registrar el servidor local desde la terminal:

```sh
claude mcp add rustyard -- rustyard mcp
```

En cualquier caso, la capa MCP local mantiene controles estrictos: rechaza descargas sin verificación o comandos que exijan permisos de administrador (`sudo`).

## Instalación rápida por sistema operativo

El proyecto distribuye instaladores oficiales y paquetes compilados para los tres sistemas principales (también disponibles como binarios en [GitHub Releases](https://github.com/rustyardorg/rustyard/releases)):

```sh
# macOS (Homebrew)
brew install --cask rustyardorg/tap/rustyard

# Windows (PowerShell)
irm https://rustyard.store/install.ps1 | iex

# Nix
nix profile install github:rustyardorg/rustyard
```

Si te interesa aligerar tu flujo de trabajo en terminal o descubrir alternativas nativas a aplicaciones pesadas en Electron, **Rustyard** ofrece una forma ordenada, auditable y reversible de explorar el ecosistema Rust sin perder el control sobre lo que instalas.
