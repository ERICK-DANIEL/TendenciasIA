<p align="center">
  <a href="https://tendenciasia.dev">
    <img src="docs/assets/tendenciasia-banner.webp" alt="TendenciasIA — publicación independiente en español sobre inteligencia artificial" width="100%" />
  </a>
</p>

<p align="center">
  <a href="https://tendenciasia.dev"><strong>Sitio web</strong></a> ·
  <a href="https://x.com/tendenciasiadev"><strong>X (@tendenciasiadev)</strong></a> ·
  <a href="https://tendenciasia.dev/rss.xml"><strong>RSS</strong></a> ·
  <a href="https://tendenciasia.dev/llms.txt"><strong>llms.txt</strong></a> ·
  <a href="docs/guia-desarrollo.md"><strong>Guía técnica</strong></a>
</p>

---

# TendenciasIA (`tendenciasia.dev`)

**TendenciasIA** es una publicación independiente en español dedicada a cubrir lo más relevante de la inteligencia artificial: lanzamientos de modelos, herramientas prácticas, noticias con contexto y análisis técnico profundo.

Cada artículo se construye a partir de **fuentes primarias verificables** (anuncios oficiales, documentación técnica, repositorios y reportes de investigación), con lectura rápida sin rastreadores invasivos ni *cookies*, y visualizaciones generadas de forma estática en tiempo de compilación.

## Qué contiene el sitio

```mermaid
flowchart LR
    SITE["TendenciasIA (tendenciasia.dev)"]

    SITE --> CAT["Categorías editoriales"]
    SITE --> CONT["Formato de cada artículo"]
    SITE --> DIST["Lectura y distribución"]

    CAT --> C1["Noticias (/categorias/noticias/)"]
    CAT --> C2["Modelos (/categorias/modelos/)"]
    CAT --> C3["Herramientas (/categorias/herramientas/)"]
    CAT --> C4["Análisis (/categorias/analisis/)"]

    CONT --> F1["Fuentes primarias verificables"]
    CONT --> F2["Gráficos Vega-Lite en SVG (0 KB JS)"]
    CONT --> F3["Diagramas de flujo y tablas compactas"]
    CONT --> F4["Valoración editorial del autor"]

    DIST --> D1["Búsqueda local (/buscar/)"]
    DIST --> D2["Feed RSS (/rss.xml)"]
    DIST --> D3["Índice para IA (/llms.txt)"]
    DIST --> D4["Tarjetas OG dinámicas (1200x630)"]
```

## Categorías editoriales

| Categoría | Qué cubre | Enlace |
| --- | --- | --- |
| **Noticias** | Novedades, anuncios relevantes, incidentes de seguridad y lanzamientos recientes con contexto técnico. | [Ver Noticias](https://tendenciasia.dev/categorias/noticias/) |
| **Modelos** | Comparativas de modelos fundacionales, precios por API, ventanas de contexto y benchmarks verificables. | [Ver Modelos](https://tendenciasia.dev/categorias/modelos/) |
| **Herramientas** | Aplicaciones, utilidades, clientes CLI, servidores MCP y flujos prácticos de trabajo con IA. | [Ver Herramientas](https://tendenciasia.dev/categorias/herramientas/) |
| **Análisis** | Contexto técnico, arquitectura y lecturas en profundidad sobre tendencias de la industria. | [Ver Análisis](https://tendenciasia.dev/categorias/analisis/) |

## Cómo está construido

- **Sitio estático ultrarrápido:** generado con **Astro 5** y desplegado en **Cloudflare Workers with Static Assets**.
- **Visualizaciones ligeras:** gráficos declarativos `Vega-Lite` y tarjetas de flujo compilados a SVG/HTML estático con soporte automático de modo claro y oscuro (`0 KB` de JavaScript en cliente).
- **Abierto para lectores y agentes:** incluye [RSS](https://tendenciasia.dev/rss.xml), [sitemap](https://tendenciasia.dev/sitemap-index.xml), [llms.txt](https://tendenciasia.dev/llms.txt), búsqueda local y tarjetas Open Graph generadas en build.

## Documentación técnica

Si buscas detalles de instalación local, flujo editorial, scripts de verificación o configuración de Cloudflare:

- [Guía de desarrollo, flujo editorial y despliegue](docs/guia-desarrollo.md)
- [Documento de diseño técnico](docs/designs/tendenciasia.md)

---

Creado y editado por **Erick Daniel Martínez Martínez** · [tendenciasia.dev](https://tendenciasia.dev)
