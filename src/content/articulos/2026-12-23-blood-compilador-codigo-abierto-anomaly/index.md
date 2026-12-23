---
title: "Blood abre su compilador en código abierto"
description: "Anomaly libera el compilador de Blood (v0.0.21) bajo licencia MIT: qué incluye, cómo probarlo y por qué aún no es para producción."
pubDate: 2026-12-23T16:50:00-06:00
category: noticias
tags:
  - blood
  - anomaly
  - codigo-abierto
  - lenguajes-de-programacion
  - agentes-ia
heroImage: ./hero.webp
heroImageAlt: "Cartel risográfico en papel hueso con franjas negras rasgadas, sello OPEN SOURCE y título BLOOD en rojo carmín"
heroImageCredit: "Ilustración editorial generada para TendenciasIA"
authorTakeaway: "Que Anomaly abra el compilador y el código base de Blood cambia la conversación: ya no es solo una vitrina con cinco herramientas rápidas, sino un proyecto que cualquiera puede instalar y revisar. Su honestidad al admitir fallos abiertos y advertir que no sirve aún para producción suma puntos, pero la prueba real empieza ahora."
sources:
  - label: "Sitio oficial de Blood — blood-lang.org"
    url: "https://blood-lang.org/"
  - label: "Repositorio oficial anomalyco/blood — GitHub"
    url: "https://github.com/anomalyco/blood"
  - label: "Notas de lanzamiento de Blood v0.0.21 — GitHub Releases"
    url: "https://github.com/anomalyco/blood/releases"
draft: false
---

Anomaly, el equipo detrás del asistente de programación OpenCode, dio el paso que la comunidad llevaba días esperando: publicó el código fuente y las descargas del compilador de **Blood** ([sitio oficial de Blood](https://blood-lang.org/)) bajo licencia MIT, una de las licencias de código abierto más permisivas que existen.

Hace apenas unos días, cuando revisamos el proyecto en [nuestro análisis inicial sobre cómo funciona Blood por dentro](/articulos/blood-lenguaje-sistemas-anomaly/), la principal crítica en foros técnicos era que solo se podían probar cinco utilidades de terminal, mientras el compilador (el programa que traduce código a aplicaciones listas para ejecutarse) seguía oculto tras barras negras en su portada. Con la publicación abierta del [repositorio oficial anomalyco/blood en GitHub](https://github.com/anomalyco/blood) y la versión **v0.0.21**, esa etapa de misterio terminó.

## Qué cambió con esta apertura

El salto no consiste solo en subir archivos a GitHub, sino en permitir que cualquier persona instale el lenguaje en su computadora, compile proyectos propios y revise con sus propios ojos si las promesas de velocidad y seguridad se sostienen.

```flow
{
  "variant": "split",
  "label": "Comparación entre el lanzamiento inicial de Blood y la apertura del compilador",
  "steps": [
    {
      "number": "01",
      "kicker": "21 de diciembre",
      "title": "Solo cinco programas de muestra",
      "summary": "El sitio mostraba métricas rápidas de bgrep, bfd, bdu, bjq y bawk, pero mantenía censurado el instalador del lenguaje y cerrado el código del compilador.",
      "meta": "Vitrina sin código fuente"
    },
    {
      "number": "02",
      "kicker": "Versión v0.0.21",
      "title": "Compilador y librerías abiertas",
      "summary": "Se libera el instalador oficial para macOS, Linux y Windows, junto con el código bajo licencia MIT y paquetes integrados para web, bases de datos e interfaces.",
      "meta": "Pre-alfa verificable",
      "highlight": true
    }
  ]
}
```

Además de ofrecer descargas listas para **macOS (Apple Silicon)** y **Linux**, la [versión v0.0.21 en GitHub Releases](https://github.com/anomalyco/blood/releases) añade paquetes compilados oficialmente para **Windows** (`x86-64`), ampliando el alcance para quienes quieran experimentar sin tener que compilar todo desde cero.

## Qué viene incluido sin instalar extras

Uno de los mayores dolores de cabeza al aprender un lenguaje nuevo es buscar librerías externas para tareas básicas. Blood apuesta por un enfoque de "baterías incluidas": desde el primer momento trae herramientas integradas para construir software real, tanto programas nativos de escritorio o servidor como aplicaciones ligeras en **WebAssembly** (el formato pensado para correr código rápido dentro del navegador y entornos portables).

| Área | Qué ofrece Blood de serie | Para qué sirve en la práctica |
| --- | --- | --- |
| **Web y red** | Módulos para HTTP, gRPC, JSON-RPC y conexiones seguras | Crear servidores, APIs y clientes de internet sin depender de decenas de paquetes |
| **Bases de datos** | `bsqlite` (SQLite escrito en Blood), PostgreSQL y Redis | Guardar y consultar información local o en servidor desde el mismo lenguaje |
| **Interfaces** | Librerías para terminal (`tui`) y ventanas nativas (`ui`) | Armar aplicaciones visuales de escritorio o paneles en consola |
| **Archivos y datos** | Soporte integrado para JSON, YAML, TOML, CSV y compresión | Leer configuraciones, procesar tablas y comprimir archivos pesados |
| **Utilidades CLI** | `bgrep`, `bfd`, `bdu`, `bjq` y `bawk` | Reemplazos rápidos para buscar texto, revisar carpetas o filtrar datos en terminal |

La propuesta busca combinar dos mundos que suelen chocar: la velocidad de programas que corren directo sobre el equipo y una experiencia ordenada donde las funciones avisan explícitamente qué permisos necesitan (como leer archivos o conectarse a internet), lo que facilita probar cambios rápido y detectar errores antes de ejecutar nada.

## Cómo probarlo en un par de minutos

Quienes tengan curiosidad pueden instalar el compilador desde la terminal con el instalador oficial y crear un pequeño proyecto de prueba llamado `hello`:

```bash
curl -fsSLO https://github.com/anomalyco/blood/raw/HEAD/tools/install/install.sh && sh install.sh
export PATH="$HOME/.blood/bin:$PATH"

blood new hello && cd hello
blood test
blood run
```

Estos comandos descargan el entorno, crean una carpeta base lista para editar, corren las pruebas automáticas y ejecutan el primer programa. Si solo te interesan las cinco herramientas de consola (sin aprender el lenguaje), siguen disponibles por separado mediante Homebrew (`brew install anomalyco/tap/blood-tools`).

## Advertencias claras: aún es pre-alfa

Conviene leer con calma la letra chica que el propio equipo de Anomaly colocó en la portada del repositorio. Blood está en una etapa **pre-alfa temprana**, es decir, un terreno de pruebas donde todavía se afinan piezas clave antes de pensar en estabilidad.

Sus creadores advierten de forma explícita cuatro límites importantes:

- **Cambios que rompen código previo:** antes de llegar a la versión `1.0`, la sintaxis y las librerías pueden cambiar de una actualización a otra sin garantizar compatibilidad hacia atrás.
- **Revisión de memoria incompleta:** aunque la bandera principal del proyecto es evitar errores de memoria sin usar bloques inseguros, el equipo reconoce que el verificador todavía tiene huecos conocidos por cerrar.
- **Seguridad y cifrado sin auditar:** los módulos de criptografía, contraseñas y conexiones cifradas (`std.crypto`, `pkg/tls` o `pkg/jwt`) no han pasado por auditorías independientes y no deben usarse en servicios reales ni con datos sensibles.
- **Uso recomendado hoy:** experimentar, curiosear cómo funciona un lenguaje moderno o probar ideas pequeñas, nunca reemplazar sistemas en producción.

## Por qué este lanzamiento importa en 2026

Más allá de si Blood logra o no competir a largo plazo con referentes consolidados como Rust o Go, su apertura refleja un cambio muy visible en cómo nace el software actual. El proyecto, liderado por Kit Langton dentro de Anomaly, se diseñó pensando en flujos donde humanos y agentes de inteligencia artificial escriben, revisan y corrigen código a gran velocidad.

Para ese tipo de trabajo, esperar minutos a que un proyecto termine de compilar o lidiar con errores ocultos en tiempo de ejecución es un freno enorme. Al abrir su compilador al público, Anomaly convierte una conversación teórica sobre "lenguajes pensados para la era de los agentes" en algo concreto que cualquiera puede descargar, romper y juzgar con hechos.
