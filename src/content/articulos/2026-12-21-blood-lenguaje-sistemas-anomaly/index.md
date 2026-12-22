---
title: "Blood: el lenguaje de sistemas de Anomaly"
description: "Qué es Blood (blood-lang.org): el lenguaje sin unsafe ni GC de Kit Langton y Anomaly, cómo funciona y cómo compite con Rust."
pubDate: 2026-12-21T22:55:00-06:00
category: analisis
tags:
  - blood
  - anomaly
  - lenguajes-de-programacion
  - rust
  - herramientas-cli
heroImage: ./hero.webp
heroImageAlt: "Portada oscura estilo dossier con título BLOOD en rojo carmesí, barras censuradas, grafo de efectos y métricas"
heroImageCredit: "Ilustración editorial para TendenciasIA inspirada en la estética de blood-lang.org"
heroImageCreditUrl: "https://blood-lang.org/"
authorTakeaway: "Blood despierta interés por dos motivos concretos: primero, porque respalda su propuesta con cinco binarios reales antes de abrir el compilador; segundo, porque encarna una corriente clave de 2026, donde equipos centrados en agentes diseñan lenguajes con efectos tipados, cero unsafe y compilación en milisegundos."
sources:
  - label: "Sitio oficial de Blood — blood-lang.org"
    url: "https://blood-lang.org/"
  - label: "Repositorio oficial anomalyco/blood — GitHub"
    url: "https://github.com/anomalyco/blood"
  - label: "Documentación y benchmarks de bgrep — blood-lang.org"
    url: "https://blood-lang.org/bgrep"
  - label: "Documentación y benchmarks de bfd — blood-lang.org"
    url: "https://blood-lang.org/bfd"
  - label: "Documentación y benchmarks de bdu — blood-lang.org"
    url: "https://blood-lang.org/bdu"
  - label: "Documentación y benchmarks de bjq — blood-lang.org"
    url: "https://blood-lang.org/bjq"
  - label: "Documentación y benchmarks de bawk — blood-lang.org"
    url: "https://blood-lang.org/bawk"
draft: false
---

**Blood** ([sitio oficial blood-lang.org](https://blood-lang.org/)) es un nuevo lenguaje de programación de sistemas que compila a **código nativo** y **WebAssembly (WASM)** con una promesa ambiciosa: seguridad de memoria sin recolector de basura, **cero bloques `unsafe`**, tipos de refinamiento, efectos tipados y verificaciones incrementales en milisegundos.

A diferencia de la mayoría de lenguajes experimentales que se anuncian primero con un manifiesto o una especificación extensa, Blood eligió una presentación poco habitual (reflejada incluso en su web de estética de expediente desclasificado con líneas censuradas): antes de liberar el compilador y el manual completo, publicó **cinco utilidades de terminal escritas en el propio lenguaje** y las puso a competir directamente contra referentes en Rust, C y Go.

## Quién hizo Blood y cuál es su estado actual

El creador del lenguaje es **Kit Langton** (`@kitlangton`), ingeniero conocido en la comunidad por su trabajo en el ecosistema **Effect** de TypeScript y en **OpenCode**, el agente de programación de código abierto desarrollado por **Anomaly** (`anomalyco`). Blood nace justamente bajo el paraguas de Anomaly con licencia **MIT** y acumula ya **más de 2,800 estrellas** en el [repositorio oficial anomalyco/blood en GitHub](https://github.com/anomalyco/blood), donde Kit Langton figura como autor principal.

El proyecto encaja además en una conversación muy activa durante 2026: diseñar lenguajes optimizados para el ciclo rápido de iteración con agentes de programación. En entrevistas y discusiones comunitarias se ha destacado que el compilador fue prototipado intensivamente con flujos asistidos por IA y pensado para ofrecer garantías estáticas fuertes con retroalimentación casi instantánea.

Conviene aclarar con precisión qué está disponible hoy y qué sigue pendiente:

- **Ya disponible:** las cinco herramientas CLI precompiladas (`bgrep`, `bfd`, `bdu`, `bjq` y `bawk`) para macOS ARM64, Linux x86_64 (v3 y baseline), Linux ARM64 y Windows x86_64, junto con sus páginas técnicas y tablas de rendimiento.
- **Pendiente de publicación:** el código fuente del compilador autoalojado, la biblioteca estándar y la referencia completa del lenguaje. En la portada de `blood-lang.org` el comando de instalación del compilador sigue cubierto por una barra censurada con la nota de que llegará próximamente.

## Cómo funciona Blood por dentro

La arquitectura que documenta Anomaly en su portal y en las páginas técnicas de las herramientas descansa sobre cuatro mecanismos que se refuerzan entre sí:

```flow
{
  "label": "Los cuatro pilares técnicos de Blood",
  "steps": [
    {
      "number": "01",
      "kicker": "Memoria",
      "title": "Sin GC ni unsafe",
      "summary": "Usa semántica de valores, propiedad léxica, move explícito y tipos lineales para recursos del sistema.",
      "meta": "zero RC · linear enum"
    },
    {
      "number": "02",
      "kicker": "Pruebas estáticas",
      "title": "Tipos de refinamiento",
      "summary": "Demuestra límites de arreglos y aritmética al compilar, eliminando chequeos y traps en ejecución.",
      "meta": "pos + 32 <= len"
    },
    {
      "number": "03",
      "kicker": "Capacidades",
      "title": "Efectos tipados",
      "summary": "Cada función declara servicios en needs y errores en fails, sustituibles en RAM con provide.",
      "meta": "needs · fails · provide",
      "highlight": true
    },
    {
      "number": "04",
      "kicker": "Compilador",
      "title": "Almacén por hash",
      "summary": "Guarda cada definición en un almacén tipado y reverifica solo la función editada y sus pruebas.",
      "meta": "~32 ms · nounwind"
    }
  ]
}
```

### Memoria segura, tipos lineales y SIMD portable

En lugar de recurrir a un recolector de basura o a conteo de referencias (*zero RC*), Blood combina **semántica de valores**, **propiedad léxica** con transferencias `move` explícitas y **tipos lineales** (`linear enum`). Un recurso lineal, como un descriptor de archivo del sistema (`std.os.Fd`), obliga al programador a consumirlo explícitamente en todas las rutas posibles de ejecución; si alguna rama lo olvida, el código simplemente no compila.

A esto se suman los **tipos de refinamiento** (*refinement types*). Al probar en tiempo de compilación invariantes como `pos + 32 <= len`, el compilador elimina comprobaciones redundantes de límites sin abrir bloques `unsafe`. Según la [documentación técnica de bgrep](https://blood-lang.org/bgrep), este enfoque permite escribir rutinas vectorizadas portables con `std.simd` (que compilan a NEON en ARM64, AVX2 en x86-64-v3 y `simd128` en WebAssembly) sin punteros crudos ni implementaciones separadas en código inseguro por arquitectura.

### Efectos tipados y pruebas sin disco

El rasgo que más delata la influencia de **Effect** en Kit Langton es el sistema de efectos tipados nativo. Una función no puede tocar el disco, la red, las variables de entorno o el reloj a escondidas: debe declararlo en su firma con `needs { ... }` y declarar sus fallos recuperables con `fails { ... }`. Si intenta invocar `Net` sin haberlo pedido en `needs`, el compilador detiene la compilación.

```text
// Firma conceptual documentada en blood-lang.org
fn buscar_patron(...) needs { Fs, Env, Clock } fails { std.os.Errno }

// En pruebas unitarias, los efectos se inyectan en memoria (despacho estático)
provide { WalkSpyFs, EmptyEnv, FixedClock } {
  // Sin archivos temporales ni llamadas reales al sistema
}
```

Como los manejadores se resuelven mediante **despacho estático**, cambiar el sistema de archivos real por una implementación en memoria (`MemFs` o `WalkSpyFs`) no introduce sobrecosto dinámico y permite correr suites completas con cero directorios temporales.

### Compilador incremental direccionado por contenido

El compilador de Blood es **autoalojado** (escrito en el propio Blood seguro) y guarda el código en un almacén tipado con una definición por hash, una idea cercana a la filosofía de **Unison**. Cuando cambias una función, el compilador no reconstruye todo el paquete: identifica únicamente la definición alterada, los llamadores afectados y las pruebas alcanzadas, completando la reverificación en decenas de milisegundos (en el sitio muestran ejemplos de **32 ms**). Además genera binarios `nounwind` sin tablas de desenrollado de pila, e integra utilidades de perfilado como `blood profile` (`--prove`, `--alloc`, `--mca` y `--sample` en Linux).

## Blood frente a Rust, C y Go

La propia web dedica una sección llamada *blood beside rust* a contrastar sus decisiones de diseño con las de Rust y otros lenguajes de sistemas consolidados. La siguiente tabla resume las diferencias arquitectónicas clave:

| Dimensión | Blood (según Anomaly) | Rust | C y Go |
| --- | --- | --- | --- |
| **Seguridad de memoria** | Propiedad léxica, tipos lineales y cero `unsafe` | *Borrow checker* estricto con escape `unsafe` | Manual en C; recolector de basura en Go |
| **SIMD de alto rendimiento** | `std.simd` portable verificado por refinamiento | Crates como `memchr` usan bloques `unsafe` por CPU | Intrínsecos manuales en C; ensamblador en Go |
| **Cierre de recursos** | `linear enum` exige consumo en compilación | `Drop` automático (eludible con `mem::forget`) | Limpieza manual en C; `defer` en tiempo de ejecución en Go |
| **Efectos y pruebas** | `needs` / `fails` / `provide` nativos en RAM | Sin sistema de efectos nativo; suele usar `tmpdir` | Sin efectos tipados; inyección vía interfaces en Go |
| **Verificación incremental** | Por definición en almacén tipado (~32 ms) | Incremental por unidad dentro del *crate* (`cargo`) | Compilación por archivo en C; muy rápida por paquete en Go |

> Aunque Rust exige bloques `unsafe` en librerías de bajo nivel o FFI, cuenta con más de una década de auditorías, estándar maduro y un ecosistema masivo. Blood promete cerrar esa brecha en seguridad y velocidad de iteración, pero todavía debe demostrar cómo resuelve el contacto con syscalls del sistema operativo una vez que publique su código fuente.

## Las cinco herramientas CLI y sus benchmarks

Para demostrar que el lenguaje produce binarios competitivos hoy mismo, Anomaly publicó cinco reemplazos directos de utilidades muy populares, sin dependencias de C y verificables mediante instalación con Homebrew (`brew install anomalyco/tap/blood-tools`) o scripts con suma SHA-256:

| Herramienta | Reemplaza a | Rendimiento publicado por Blood | Detalle técnico destacado |
| --- | --- | --- | --- |
| **[bgrep](https://blood-lang.org/bgrep)** (`v0.1.7`) | `ripgrep` (Rust) | 1.15× a 1.99× más rápido en repos; 3.26× en `-z` | Descompresión gzip propia, `0 B` de tablas unwind y binario ~1.87× menor |
| **[bfd](https://blood-lang.org/bfd)** (`v0.1.2`) | `fd` (Rust) | 1.55× a 2.40× más rápido en 373,809 archivos | Menos de un tercio de RAM y binario Linux de 1.66 MiB frente a 3.99 MiB |
| **[bdu](https://blood-lang.org/bdu)** (`v0.1.1`) | `du` / `dust` / `dua` | 7.16× vs GNU `du`; 2.50× vs `dust`; 1.12× vs `dua` | Pico de 8.9 MiB de RSS frente a 113.1 MiB en `dust` (12.7× menos RAM) |
| **[bjq](https://blood-lang.org/bjq)** (`v0.1.1`) | `jq` (C) y `jaq` (Rust) | 13.3× a 30.0× vs `jq` y 7.28× a 14.96× vs `jaq` | En NDJSON de 22.7 MB usa 2.67 MiB frente a 284–293 MiB en `-s length` |
| **[bawk](https://blood-lang.org/bawk)** (`v0.1.1`) | `mawk`, `gawk`, `frawk` | 3.04× a 5.9× vs `mawk`; 3.20× a 5.54× vs `frawk` | Ganador en 18 de 18 cargas POSIX verificadas por hash SHA |

Las cifras anteriores provienen de las pruebas publicadas por el propio equipo (por ejemplo en Apple M5 Max para `bgrep` y equipos de 8 núcleos en Linux para varias pruebas de `bfd` y `bdu`). Son resultados llamativos, aunque en ingeniería de sistemas conviene tratar cualquier benchmark propio como punto de partida hasta que terceros puedan compilar y perfilar el código fuente completo.

## Recepción técnica y qué queda por ver

El lanzamiento generó un debate intenso en Hacker News, Reddit y X por tres frentes claros:

1. **Expectación por la mezcla de paradigmas:** combinar tipos de refinamiento, efectos tipados estilo Effect/Koka, almacenamiento direccionado por contenido tipo Unison y binarios nativos sin GC resuelve dolores reales tanto para humanos como para agentes autónomos.
2. **Críticas al orden del lanzamiento:** varios desarrolladores cuestionaron anunciar comparativas agresivas contra proyectos maduros como `ripgrep` antes de abrir el compilador y el código de la biblioteca estándar en GitHub.
3. **El debate sobre el "cero `unsafe`":** parte de la comunidad espera revisar exactamente cómo interactúan el compilador y `std.os.Libc` con llamadas al núcleo del sistema operativo para confirmar dónde vive la base de confianza (*trusted computing base*) del lenguaje.

Cuando Anomaly retire las barras de censura en `blood-lang.org` y libere el compilador bajo licencia MIT, quedará claro si Blood es una vitrina brillante del potencial de los flujos de desarrollo con agentes o el inicio de un contendiente serio en el terreno que hoy dominan Rust, C y Zig.
