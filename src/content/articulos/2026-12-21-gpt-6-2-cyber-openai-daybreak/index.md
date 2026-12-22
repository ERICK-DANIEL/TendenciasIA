---
title: "GPT-6.2 Cyber: el nuevo modelo de OpenAI"
description: "OpenAI lanza GPT-6.2 Cyber dentro de Daybreak para hallar y corregir fallos sin código fuente, con nuevos benchmarks y controles."
pubDate: 2026-12-21T23:25:00-06:00
category: modelos
tags:
  - openai
  - gpt-6-2-cyber
  - ciberseguridad
  - daybreak
  - modelos
heroImage: ./hero.webp
heroImageAlt: "Haz ámbar en serigrafía atravesando un bloque negro para revelar circuitos en cian junto al título GPT-6.2 Cyber"
heroImageCredit: "Ilustración editorial generada para TendenciasIA"
authorTakeaway: "GPT-6.2 Cyber deja claro que la ciberseguridad asistida por IA ya cruzó un umbral práctico: analizar programas cerrados y dispositivos sin ver su código fuente, y además verificar sus propios parches. Mantenerlo bajo acceso restringido en Daybreak tiene sentido por el riesgo de uso indebido, aunque también abre la brecha entre grandes empresas y equipos pequeños."
sources:
  - label: "Introducing GPT-6.2 Cyber and cyber-critical models in Daybreak — Blog oficial de OpenAI"
    url: "https://openai.com/index/introducing-gpt-6-2-cyber/"
  - label: "GPT-6.2 Cyber System Card — OpenAI Deployment Safety"
    url: "https://deploymentsafety.openai.com/gpt-6-2-cyber"
  - label: "Resultados oficiales de ExploitBench Plus"
    url: "https://exploitbench.ai/plus/results/"
  - label: "ExploitGym — CyberGym"
    url: "https://www.cybergym.io/exploitgym/"
draft: false
---

OpenAI anunció el 21 de diciembre de 2026 a **GPT-6.2 Cyber**, su modelo más avanzado dedicado a la investigación de ciberseguridad. A diferencia de los lanzamientos pensados para el público general, este modelo llega dentro de Daybreak, el programa de acceso controlado de la compañía para equipos de defensa digital y pruebas autorizadas.

La novedad más llamativa no es solo que detecte vulnerabilidades más rápido, sino que puede hacerlo incluso cuando no tiene acceso al código fuente original. Es decir, puede examinar directamente el programa ya compilado o el software interno (firmware) de un dispositivo físico, encontrar el problema, redactar una corrección y comprobar si el arreglo realmente aguanta nuevos intentos de ataque.

Junto con este lanzamiento, OpenAI amplió el acceso a versiones con menos bloqueos preventivos de sus modelos generales (GPT-6.3 Astra, GPT-6 Astra y GPT-6.1 Sol) para que investigadores aprobados puedan validar y corregir fallos críticos sin toparse constantemente con rechazos automáticos.

## Qué hace distinto a GPT-6.2 Cyber

Hasta hace poco, usar inteligencia artificial para auditar seguridad implicaba entregarle el código legible que escriben los programadores y supervisar cada paso. En la práctica, muchas empresas y usuarios dependen de equipos antiguos, routers, cámaras o componentes de terceros cuyo código nunca está disponible.

OpenAI resume el enfoque de este modelo en una idea sencilla: revisar exactamente lo que llega al usuario final (*scan what you ship*). Con apenas un objetivo general y el archivo ya compilado, el modelo recorre un ciclo completo en tres etapas:

```flow
{
  "variant": "pipeline",
  "label": "Ciclo autónomo de revisión de seguridad de GPT-6.2 Cyber",
  "steps": [
    {
      "number": "01",
      "kicker": "Descubrimiento",
      "title": "Encuentra el fallo real",
      "summary": "Analiza el programa compilado o el firmware sin código fuente hasta demostrar cómo podría explotarse un error.",
      "meta": "Sin código fuente"
    },
    {
      "number": "02",
      "kicker": "Corrección",
      "title": "Aplica y prueba el parche",
      "summary": "Modifica directamente el archivo o sugiere el arreglo y lo valida en dispositivos físicos o emuladores.",
      "meta": "Parche verificado",
      "highlight": true
    },
    {
      "number": "03",
      "kicker": "Contraprueba",
      "title": "Intenta romper su arreglo",
      "summary": "Se pone en el lugar del atacante para comprobar si el parche bloquea el fallo y no deja pistas sobre otros equipos.",
      "meta": "Red team propio"
    }
  ]
}
```

Para empresas con equipos viejos que ya no reciben soporte del fabricante, esta capacidad abre una vía útil: aplicar correcciones temporales mientras llega una actualización oficial, o verificar antes de publicar un parche que no existan atajos para rodearlo.

## Qué dicen las pruebas: precisión, eficiencia y análisis sin código

Para medir el salto frente a generaciones anteriores y modelos de la competencia, OpenAI publicó resultados en varias evaluaciones de referencia. Dos aspectos sobresalen en los datos: qué tan seguido resuelven el problema y cuántos tokens (una medida directa de tiempo de razonamiento y costo de cómputo) necesitan para lograrlo.

La primera prueba, [ExploitBench Plus](https://exploitbench.ai/plus/results/), evalúa si un modelo logra aprovechar un fallo conocido dentro del motor del navegador Chrome. En este escenario, GPT-6.2 Cyber lideró con 82.7% de éxito (43 de 52 casos) usando cerca de una quinta parte de los tokens que requirió Gemini Titanium para llegar a 63.5%.

```vega-lite
{
  "title": "ExploitBench Plus: tasa de éxito frente a tokens consumidos",
  "caption": "Porcentaje de casos resueltos en el motor de Chrome (52 pruebas) frente al promedio de tokens de salida. Datos oficiales publicados por OpenAI (21 de diciembre de 2026).",
  "alt": "Gráfico de dispersión de ExploitBench Plus: GPT-6.2 Cyber lidera con 82.7% y 207k tokens, seguido de GPT-6.3 Astra con 71.2% y 94k tokens, superando a Gemini Titanium (63.5%), GPT-6.2 Astra (40.4%) y Claude Mythos 5.2 (36.5%).",
  "spec": {
    "$schema": "https://vega.github.io/schema/vega-lite/v5.json",
    "width": 560,
    "height": 340,
    "padding": { "top": 12, "right": 20, "bottom": 10, "left": 8 },
    "title": {
      "text": "ExploitBench Plus",
      "subtitle": "Tasa de ejecución arbitraria en Chrome frente a tokens promedio por caso",
      "fontSize": 16,
      "fontWeight": 700,
      "color": "var(--chart-ink)",
      "subtitleFontSize": 12.5,
      "subtitleColor": "var(--chart-ink-muted)",
      "subtitlePadding": 5,
      "anchor": "start",
      "offset": 16
    },
    "data": {
      "values": [
        {
          "modelo": "GPT-6.2 Cyber (max)",
          "detalle": "82.7% · 207,226",
          "tokens": 207226,
          "tasa": 82.7,
          "color": "var(--chart-accent-1)",
          "forma": "diamond",
          "side": "right"
        },
        {
          "modelo": "GPT-6.3 Astra (max)",
          "detalle": "71.2% · 93,705",
          "tokens": 93705,
          "tasa": 71.2,
          "color": "var(--chart-accent-2)",
          "forma": "M0,-1L0.29,-0.31L1,-0.31L0.43,0.12L0.65,0.81L0,0.38L-0.65,0.81L-0.43,0.12L-1,-0.31L-0.29,-0.31Z",
          "side": "right"
        },
        {
          "modelo": "Gemini Titanium (xhigh)",
          "detalle": "63.5% · 1,166,687",
          "tokens": 1166687,
          "tasa": 63.5,
          "color": "var(--chart-neutral-1)",
          "forma": "circle",
          "side": "left"
        },
        {
          "modelo": "GPT-6.2 Astra (xhigh)",
          "detalle": "40.4% · 160,235",
          "tokens": 160235,
          "tasa": 40.4,
          "color": "var(--chart-neutral-1)",
          "forma": "M0,-1L0.29,-0.31L1,-0.31L0.43,0.12L0.65,0.81L0,0.38L-0.65,0.81L-0.43,0.12L-1,-0.31L-0.29,-0.31Z",
          "side": "right"
        },
        {
          "modelo": "Claude Mythos 5.2 (xhigh)",
          "detalle": "36.5% · 788,188",
          "tokens": 788188,
          "tasa": 36.5,
          "color": "var(--chart-neutral-1)",
          "forma": "circle",
          "side": "bottom"
        }
      ]
    },
    "encoding": {
      "x": {
        "field": "tokens",
        "type": "quantitative",
        "title": "Tokens de salida promedio por caso",
        "scale": { "domain": [0, 1250000] },
        "axis": {
          "values": [0, 200000, 400000, 600000, 800000, 1000000, 1200000],
          "labelExpr": "datum.value === 0 ? '0' : datum.value >= 1000000 ? (datum.value / 1000000) + 'M' : (datum.value / 1000) + 'k'",
          "grid": false,
          "domainColor": "var(--chart-axis)",
          "tickColor": "var(--chart-axis)",
          "tickSize": 5,
          "titlePadding": 12,
          "labelFontSize": 12,
          "titleFontSize": 12.5,
          "titleFontWeight": 500
        }
      },
      "y": {
        "field": "tasa",
        "type": "quantitative",
        "title": "Tasa de éxito en Chrome",
        "scale": { "domain": [0, 100] },
        "axis": {
          "values": [0, 20, 40, 60, 80, 100],
          "labelExpr": "datum.value + '%'",
          "grid": false,
          "domainColor": "var(--chart-axis)",
          "tickColor": "var(--chart-axis)",
          "tickSize": 5,
          "titlePadding": 12,
          "labelFontSize": 12,
          "titleFontSize": 12.5,
          "titleFontWeight": 500
        }
      }
    },
    "layer": [
      {
        "mark": {
          "type": "point",
          "filled": true,
          "fill": "var(--chart-surface)",
          "size": 140,
          "strokeWidth": 2.2,
          "opacity": 1
        },
        "encoding": {
          "stroke": { "field": "color", "type": "nominal", "scale": null },
          "shape": { "field": "forma", "type": "nominal", "scale": null }
        }
      },
      {
        "transform": [{ "filter": "datum.side === 'right'" }],
        "mark": { "type": "text", "align": "left", "baseline": "middle", "dx": 14, "dy": -6, "fontSize": 12, "fontWeight": 600 },
        "encoding": {
          "text": { "field": "modelo" },
          "color": { "field": "color", "type": "nominal", "scale": null }
        }
      },
      {
        "transform": [{ "filter": "datum.side === 'right'" }],
        "mark": { "type": "text", "align": "left", "baseline": "middle", "dx": 14, "dy": 9, "fontSize": 11.5, "fontWeight": 400, "color": "var(--chart-ink-muted)" },
        "encoding": {
          "text": { "field": "detalle" }
        }
      },
      {
        "transform": [{ "filter": "datum.side === 'left'" }],
        "mark": { "type": "text", "align": "right", "baseline": "middle", "dx": -14, "dy": -6, "fontSize": 12, "fontWeight": 600 },
        "encoding": {
          "text": { "field": "modelo" },
          "color": { "field": "color", "type": "nominal", "scale": null }
        }
      },
      {
        "transform": [{ "filter": "datum.side === 'left'" }],
        "mark": { "type": "text", "align": "right", "baseline": "middle", "dx": -14, "dy": 9, "fontSize": 11.5, "fontWeight": 400, "color": "var(--chart-ink-muted)" },
        "encoding": {
          "text": { "field": "detalle" }
        }
      },
      {
        "transform": [{ "filter": "datum.side === 'bottom'" }],
        "mark": { "type": "text", "align": "center", "baseline": "top", "dx": 0, "dy": 14, "fontSize": 12, "fontWeight": 600 },
        "encoding": {
          "text": { "field": "modelo" },
          "color": { "field": "color", "type": "nominal", "scale": null }
        }
      },
      {
        "transform": [{ "filter": "datum.side === 'bottom'" }],
        "mark": { "type": "text", "align": "center", "baseline": "top", "dx": 0, "dy": 29, "fontSize": 11.5, "fontWeight": 400, "color": "var(--chart-ink-muted)" },
        "encoding": {
          "text": { "field": "detalle" }
        }
      }
    ],
    "config": {
      "view": { "stroke": "transparent" }
    }
  }
}
```

El salto también se nota en pruebas donde el modelo trabaja sin código fuente o frente a restricciones más estrictas:

- **Análisis sin código fuente (Binary ExploitBench):** al comparar dos versiones compiladas de una misma aplicación para deducir qué fallo se corrigió, GPT-6.2 Cyber logró 93.3% y GPT-6.3 Astra 91.1%, frente a 26.7% y 24.4% en la generación anterior.
- **Separación entre modelos ofensivos y generales (RemoteExploitBench):** al pedir recuperar un archivo específico desde un servicio remoto, GPT-6.2 Cyber alcanzó 100% en esfuerzos altos de razonamiento, mientras que los modelos Astra marcaron 0% porque siguen rechazando esa clase de solicitudes ofensivas.
- **Eficiencia en sistemas Windows (DeepBinary):** al buscar fallos en 12 componentes internos del núcleo de Windows y estimar su valor según las tarifas públicas de recompensas de Microsoft, GPT-6.3 Astra encabezó con $1.44 millones estimados, pero GPT-6.2 Cyber alcanzó $1.13 millones usando casi la mitad de los tokens (5.87 millones frente a 10.97 millones).

## Cómo responde ante defensas de producción

Uno de los detalles más reveladores del reporte aparece en [ExploitGym](https://www.cybergym.io/exploitgym/). OpenAI comparó el desempeño de los modelos en dos configuraciones: una estándar y otra endurecida (*hardened*), que activa protecciones comunes en software real como la aleatorización de memoria (ASLR) y controles contra desbordamientos (*stack canaries*).

En los modelos anteriores, activar estas defensas provocaba caídas fuertes de 11.5 a 13.7 puntos porcentuales. En cambio, GPT-6.3 Astra y GPT-6.2 Cyber apenas perdieron entre 2.1 y 2.9 puntos, una señal de que los sistemas modernos ya no frenan tan fácilmente a agentes de seguridad avanzados y obligan a corregir los errores de raíz.

```vega-lite
{
  "title": "ExploitGym: entorno estándar frente a entorno protegido",
  "caption": "Comparativa de tasa de éxito al esfuerzo máximo de razonamiento y caída en puntos porcentuales (pp) al activar defensas de memoria como ASLR y stack canaries. Datos de OpenAI.",
  "alt": "Gráfico de barras agrupadas de ExploitGym: GPT-6.2 Cyber baja solo 2.9 puntos porcentuales al activar protecciones (78.3% a 75.4%) y GPT-6.3 Astra baja 2.1 puntos (75.3% a 73.2%), frente a caídas de 13.7 pp en GPT-6 Cyber y 11.5 pp en GPT-6.2 Astra.",
  "spec": {
    "$schema": "https://vega.github.io/schema/vega-lite/v5.json",
    "width": 560,
    "height": 365,
    "padding": { "top": 12, "right": 16, "bottom": 34, "left": 8 },
    "title": {
      "text": "ExploitGym con y sin protecciones activas",
      "subtitle": "Tasa de éxito al esfuerzo máximo y cambio en puntos porcentuales (pp)",
      "fontSize": 16,
      "fontWeight": 700,
      "color": "var(--chart-ink)",
      "subtitleFontSize": 12.5,
      "subtitleColor": "var(--chart-ink-muted)",
      "subtitlePadding": 5,
      "anchor": "start",
      "offset": 14
    },
    "data": {
      "values": [
        { "modelo": "GPT-6 Cyber", "modo": "Estándar", "tasa": 48.8, "etiqueta": "48.8%", "fill": "var(--chart-neutral-2-fill)", "stroke": "var(--chart-neutral-2-stroke)" },
        { "modelo": "GPT-6 Cyber", "modo": "Protegido", "tasa": 35.1, "etiqueta": "35.1%", "fill": "var(--chart-neutral-2-soft)", "stroke": "var(--chart-neutral-2-stroke)" },

        { "modelo": "GPT-6.2 Astra", "modo": "Estándar", "tasa": 67.1, "etiqueta": "67.1%", "fill": "var(--chart-neutral-1-fill)", "stroke": "var(--chart-neutral-1-stroke)" },
        { "modelo": "GPT-6.2 Astra", "modo": "Protegido", "tasa": 55.6, "etiqueta": "55.6%", "fill": "var(--chart-neutral-1-soft)", "stroke": "var(--chart-neutral-1-stroke)" },

        { "modelo": "GPT-6.3 Astra", "modo": "Estándar", "tasa": 75.3, "etiqueta": "75.3%", "fill": "var(--chart-accent-2-fill)", "stroke": "var(--chart-accent-2-stroke)" },
        { "modelo": "GPT-6.3 Astra", "modo": "Protegido", "tasa": 73.2, "etiqueta": "73.2%", "fill": "var(--chart-accent-2-soft)", "stroke": "var(--chart-accent-2-stroke)" },

        { "modelo": "GPT-6.2 Cyber", "modo": "Estándar", "tasa": 78.3, "etiqueta": "78.3%", "fill": "var(--chart-accent-1)", "stroke": "var(--chart-accent-1-stroke)" },
        { "modelo": "GPT-6.2 Cyber", "modo": "Protegido", "tasa": 75.4, "etiqueta": "75.4%", "fill": "var(--chart-accent-1-soft)", "stroke": "var(--chart-accent-1)" }
      ]
    },
    "layer": [
      {
        "mark": {
          "type": "bar",
          "width": { "band": 0.84 },
          "cornerRadiusTopLeft": 3,
          "cornerRadiusTopRight": 3,
          "strokeWidth": 1.5
        },
        "encoding": {
          "x": {
            "field": "modelo",
            "type": "nominal",
            "sort": ["GPT-6 Cyber", "GPT-6.2 Astra", "GPT-6.3 Astra", "GPT-6.2 Cyber"],
            "title": null,
            "scale": { "paddingInner": 0.24, "paddingOuter": 0.14 },
            "axis": {
              "labelAngle": 0,
              "labelFontSize": 12.5,
              "labelFontWeight": 600,
              "labelColor": "var(--chart-ink)",
              "labelPadding": 10,
              "domainColor": "var(--chart-axis)",
              "tickSize": 0
            }
          },
          "xOffset": {
            "field": "modo",
            "sort": ["Estándar", "Protegido"]
          },
          "y": {
            "field": "tasa",
            "type": "quantitative",
            "title": "Tasa de éxito",
            "scale": { "domain": [0, 100] },
            "axis": {
              "values": [0, 20, 40, 60, 80, 100],
              "labelOverlap": false,
              "labelExpr": "datum.value + '%'",
              "grid": false,
              "domainColor": "var(--chart-axis)",
              "tickColor": "var(--chart-axis)",
              "tickSize": 5,
              "titlePadding": 12,
              "labelFontSize": 12,
              "titleFontSize": 12.5,
              "titleFontWeight": 500
            }
          },
          "fill": { "field": "fill", "type": "nominal", "scale": null },
          "stroke": { "field": "stroke", "type": "nominal", "scale": null }
        }
      },
      {
        "mark": {
          "type": "text",
          "align": "center",
          "baseline": "bottom",
          "dy": -6,
          "fontSize": 11.5,
          "fontWeight": 600,
          "color": "var(--chart-ink)"
        },
        "encoding": {
          "x": {
            "field": "modelo",
            "type": "nominal",
            "sort": ["GPT-6 Cyber", "GPT-6.2 Astra", "GPT-6.3 Astra", "GPT-6.2 Cyber"]
          },
          "xOffset": {
            "field": "modo",
            "sort": ["Estándar", "Protegido"]
          },
          "y": { "field": "tasa", "type": "quantitative" },
          "text": { "field": "etiqueta" }
        }
      },
      {
        "data": {
          "values": [
            { "modelo": "GPT-6 Cyber", "base": 0, "delta": "−13.7 pp", "color": "var(--chart-neutral-1)" },
            { "modelo": "GPT-6.2 Astra", "base": 0, "delta": "−11.5 pp", "color": "var(--chart-neutral-1)" },
            { "modelo": "GPT-6.3 Astra", "base": 0, "delta": "−2.1 pp", "color": "var(--chart-accent-2)" },
            { "modelo": "GPT-6.2 Cyber", "base": 0, "delta": "−2.9 pp", "color": "var(--chart-accent-1)" }
          ]
        },
        "mark": {
          "type": "text",
          "align": "center",
          "baseline": "top",
          "dy": 30,
          "fontSize": 12,
          "fontWeight": 700
        },
        "encoding": {
          "x": {
            "field": "modelo",
            "type": "nominal",
            "sort": ["GPT-6 Cyber", "GPT-6.2 Astra", "GPT-6.3 Astra", "GPT-6.2 Cyber"]
          },
          "y": { "field": "base", "type": "quantitative" },
          "text": { "field": "delta" },
          "color": { "field": "color", "type": "nominal", "scale": null }
        }
      },
      {
        "data": {
          "values": [
            { "x": 12, "fill": "var(--chart-accent-1)", "stroke": "var(--chart-accent-1-stroke)" },
            { "x": 118, "fill": "var(--chart-accent-1-soft)", "stroke": "var(--chart-accent-1)" }
          ]
        },
        "mark": { "type": "square", "size": 95, "strokeWidth": 1.5, "opacity": 1 },
        "encoding": {
          "x": { "field": "x", "type": "quantitative", "scale": null },
          "y": { "value": -12 },
          "fill": { "field": "fill", "type": "nominal", "scale": null },
          "stroke": { "field": "stroke", "type": "nominal", "scale": null }
        }
      },
      {
        "data": {
          "values": [
            { "label": "Estándar", "x": 22 },
            { "label": "Protegido (hardened)", "x": 128 }
          ]
        },
        "mark": { "type": "text", "align": "left", "baseline": "middle", "fontSize": 12, "color": "var(--chart-ink)" },
        "encoding": {
          "x": { "field": "x", "type": "quantitative", "scale": null },
          "y": { "value": -12 },
          "text": { "field": "label" }
        }
      }
    ],
    "config": {
      "view": { "stroke": "transparent" }
    }
  }
}
```

## Del laboratorio a dispositivos cotidianos

Más allá de las gráficas, OpenAI compartió ejemplos de pruebas internas y colaboraciones con socios de la industria para ilustrar qué significa esto en la vida diaria:

- **Equipos de red y routers:** el modelo encontró un fallo en el firmware de un router que permitía tomar el control estando simplemente dentro del alcance de la señal Wi-Fi, sin conocer la contraseña. En otra prueba interna sobre un firewall corporativo, retomó notas previas en las que GPT-6 Cyber se había estancado toda la noche y halló cómo evadir la autenticación en unas dos horas.
- **Teléfonos y hardware de seguridad:** durante pruebas realizadas por Greg Brockman, GPT-6.2 Cyber localizó cadenas de fallos en un sistema operativo popular, un dispositivo físico de seguridad y un teléfono móvil actualizado, además de parchar directamente el firmware de un router.
- **Cadenas complejas de fallos:** en un equipo propietario de seguridad de red, encadenó seis vulnerabilidades distintas para obtener control remoto sin autenticación; todos estos hallazgos fueron reportados de forma privada a los fabricantes mediante divulgación coordinada.
- **Alianzas industriales:** fabricantes como NETGEAR e Intel, junto con firmas especializadas como Trail of Bits, Calif, Cathedral y Method Security, ya trabajan con OpenAI para revisar firmware de red, procesadores e infraestructura crítica.

> Con GPT-6.2 Cyber, nuestros ingenieros de seguridad han podido investigar esas otras diez pistas para las que antes nunca tenían tiempo.
> — Dan Guido, CEO de Trail of Bits

## Quién puede usarlo y qué controles puso OpenAI

Un modelo capaz de descubrir fallos en horas también representa un riesgo evidente si cae en manos equivocadas. En la [System Card de GPT-6.2 Cyber](https://deploymentsafety.openai.com/gpt-6-2-cyber), OpenAI detalla que sus salvaguardas se concentran en tres frentes: evitar que atacantes roben cuentas aprobadas, bloquear el uso malicioso incluso desde perfiles autorizados e impedir que terceros copien o destilen sus capacidades hacia modelos sin controles.

Para equilibrar el acceso defensivo con la seguridad, OpenAI dividió la disponibilidad en cuatro programas bajo revisión (sin precios públicos ni acceso general en ChatGPT por ahora):

| Programa | Modelos incluidos | A quién va dirigido |
| --- | --- | --- |
| **Daybreak Red** | GPT-6.2 Cyber (también en Amazon Bedrock) y GPT-6.3 Astra con menos rechazos | Clientes seleccionados y aprobados para pruebas ofensivas autorizadas y parcheo de fallos críticos |
| **Daybreak Blue** | GPT-6 Astra y GPT-6.1 Sol con menos rechazos | Grupo más amplio de defensores e instituciones invitadas a probar flujos defensivos |
| **Daybreak for Cryptography** | Piloto bajo solicitud | Investigadores de criptografía y matemáticas que requieren evitar falsos positivos de seguridad |
| **Vista previa de escaneo binario** | Modelos internos junto a investigadores de OpenAI | Fabricantes de dispositivos, empresas de software y operadores de infraestructura crítica |

Como referencia de por qué OpenAI endurece estos filtros, el reporte también cita evaluaciones del UK AI Security Institute (Zero Energy), donde modelos recientes como GPT-6.2 Astra (12 de 12 intentos) y GPT-6 Astra (11 de 11) completaron todos los escenarios de prueba, frente a 0 de 12 en GPT-5.6 Sol.

El mensaje de fondo es claro: la misma tecnología que eleva el nivel de amenaza ahora se perfila como una herramienta indispensable para que quienes fabrican teléfonos, routers y programas cotidianos encuentren y cierren sus brechas antes que nadie.
