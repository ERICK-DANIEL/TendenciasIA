---
title: "Blood vs Rust vs Rattle: comparativa"
description: "Comparamos Blood, Rust y Rattle: tres lenguajes de sistemas que equilibran velocidad, seguridad de memoria y pruebas matemáticas."
pubDate: 2026-12-31T20:32:00-06:00
category: analisis
tags:
  - blood
  - rust
  - rattle
  - lenguajes-de-programacion
  - agentes-ia
heroImage: ./hero.webp
heroImageAlt: "Cartel estilo Bauhaus sobre papel hueso con tres bloques geométricos y los nombres BLOOD, RUST y RATTLE"
heroImageCredit: "Ilustración editorial generada para TendenciasIA"
authorTakeaway: "No estamos viendo a dos reemplazos directos de Rust, sino una bifurcación clara: Blood prioriza iterar en milisegundos con agentes de IA, Rattle demuestra que las pruebas matemáticas pueden llegar al binario final, y Rust sigue siendo el único camino sensato para producción real hoy."
sources:
  - label: "Sitio oficial de Rust — rust-lang.org"
    url: "https://www.rust-lang.org/"
  - label: "Sitio oficial de Blood — blood-lang.org"
    url: "https://blood-lang.org/"
  - label: "Repositorio oficial anomalyco/blood — GitHub"
    url: "https://github.com/anomalyco/blood"
  - label: "Sitio oficial de Rattle — rattle.org"
    url: "https://rattle.org/"
  - label: "Repositorio oficial anthropics/rattle — GitHub"
    url: "https://github.com/anthropics/rattle"
draft: false
---

Durante más de una década, **Rust** ([sitio oficial rust-lang.org](https://www.rust-lang.org/)) ha sido la referencia para escribir software rápido y seguro sin recolector de basura. Sin embargo, en diciembre de 2026 coincidieron dos lanzamientos que reabrieron el debate: **Blood**, impulsado por el equipo de Anomaly (creadores de OpenCode), y **Rattle**, liberado por Anthropic como vista previa de investigación.

Ambos nacen en plena era de los agentes de programación y toman ideas de Rust, pero responden a problemas distintos. Mientras Rust busca equilibrio industrial para cualquier proyecto serio, Blood optimiza la velocidad de prueba y corrección, y Rattle apuesta por demostrar matemáticamente que el programa hace exactamente lo prometido.

## Tres filosofías frente a frente

La forma más rápida de entender sus diferencias es comparar qué garantiza cada lenguaje antes de ejecutar una sola línea de código:

| Aspecto | Blood | Rust | Rattle |
| --- | --- | --- | --- |
| **Objetivo central** | Iteración ultrarrápida y ergonomía para agentes | Seguridad de memoria y rendimiento en producción | Corrección matemática verificada hasta el binario |
| **Control de memoria** | Propiedad sin anotaciones de vida (`'a`) | *Borrow checker* estricto con escape `unsafe` | Similar a Rust (basado en Polonius) |
| **Garantía principal** | Efectos declarados y chequeos en milisegundos | Sin errores de memoria ni carreras de datos | Contratos formales comprobados al compilar |
| **Madurez actual** | Pre-alfa temprana (licencia MIT) | Estándar maduro de la industria | Vista previa de investigación sin mantenimiento |

> Mientras Rust asegura que tu programa no rompa la memoria, Blood busca que los cambios se verifiquen casi al instante y Rattle exige demostrar con pruebas lógicas que la lógica del programa también es correcta.

## Qué aporta cada lenguaje en la práctica

### Rust: el estándar consolidado

Rust se ganó su lugar en navegadores, sistemas operativos, infraestructura en la nube y herramientas de terminal porque resuelve los errores de memoria más costosos en tiempo de compilación, sin penalizar la velocidad con un recolector de basura. Su mayor fortaleza no es solo el lenguaje, sino su ecosistema (`crates.io`), el gestor `cargo` y más de una década de auditorías.

Sus puntos de fricción aparecen justo cuando el volumen de código crece o intervienen agentes de IA:

- **Tiempos de compilación:** reconstruir y probar proyectos grandes puede tardar minutos.
- **Curva del verificador:** las reglas de propiedad y tiempos de vida (*lifetimes*) obligan tanto a humanos como a modelos a reescribir código con frecuencia.
- **Alcance de la seguridad:** garantiza seguridad de memoria y concurrencia, pero no impide errores de lógica en el negocio si faltan pruebas suficientes.

### Blood: velocidad de respuesta para la era de los agentes

Cuando revisamos la apertura de su compilador en [el análisis del lanzamiento de código abierto de Blood](/articulos/blood-compilador-codigo-abierto-anomaly/), vimos que el equipo liderado por Kit Langton diseñó el lenguaje alrededor de ciclos de retroalimentación muy cortos. En lugar de compilar todo un proyecto tras cada edición, el compilador (`anomalyco/blood`) verifica solo lo que cambió y ejecuta únicamente las pruebas afectadas.

Sus tres apuestas clave son:

- **Efectos tipados explícitos:** cada función declara en su firma si toca archivos, red o el reloj. Eso facilita que un humano audite rápido lo que escribió un agente y que las pruebas reemplacen esos servicios por versiones simuladas en memoria.
- **Sin anotaciones de vida complejas:** conserva el enfoque de propiedad y seguridad de memoria sin exigir la sintaxis de tiempos de vida de Rust.
- **Enfoque de baterías incluidas:** incorpora librerías propias para web, bases de datos (`bsqlite`), interfaces y utilidades de consola, con compilación nativa y soporte para navegadores.

Su punto débil es la madurez: el propio [repositorio oficial anomalyco/blood en GitHub](https://github.com/anomalyco/blood) advierte que sigue en pre-alfa, que su verificador de memoria tiene huecos conocidos y que sus módulos criptográficos aún no han sido auditados.

### Rattle: cuando las pruebas no son suficientes

La apuesta de Anthropic en [rattle.org](https://rattle.org/) parte de una inquietud concreta: si los modelos de IA generan cada vez más código, revisar manualmente cada línea o confiar solo en pruebas parciales se queda corto. Por eso **Rattle** mantiene una sintaxis muy cercana a Rust, pero integra **verificación formal** directamente dentro del compilador.

Así funciona su modelo de seguridad:

- **Contratos `requires` y `ensures`:** el programador (o el agente) escribe qué debe cumplirse antes de llamar a una función y qué garantiza al terminar.
- **Pruebas comprobadas por máquina:** mediante **AnTT**, su propio asistente de pruebas basado en teoría de tipos dependientes, el compilador exige demostrar esos contratos. Si la prueba falla, el binario simplemente no compila.
- **Compilador verificado:** a diferencia de otros entornos donde la garantía se pierde al traducir el código, Rattle busca trasladar esa certeza matemática hasta el ejecutable final de Linux en x86-64.

Conviene leer la advertencia del [repositorio oficial anthropics/rattle en GitHub](https://github.com/anthropics/rattle): fue publicado como un artefacto de investigación **sin mantenimiento**, no ha pasado auditorías de seguridad y tiene límites conocidos en su modelo de amenazas. No está pensado para proyectos reales en producción.

## ¿Cuál elegir según el proyecto?

Aunque comparten familia conceptual, sus casos de uso reales hoy no se pisan:

1. **Software real en producción (Rust):** si necesitas estabilidad, librerías probadas, soporte en múltiples plataformas y un equipo que pueda contratar sin fricción, Rust es la única opción lista hoy.
2. **Experimentación con flujos de agentes (Blood):** si te interesa probar un lenguaje de código abierto que busca eliminar esperas largas al compilar y hacer explícitos los permisos de cada función, Blood es un laboratorio atractivo para proyectos pequeños.
3. **Investigación en verificación formal (Rattle):** si te apasiona cómo la IA puede escribir software respaldado por pruebas matemáticas rigurosas (pensando en futuros controladores, kernels o protocolos críticos), Rattle ofrece un vistazo fascinante hacia dónde podría evolucionar la disciplina.

## Lo que esta comparativa revela sobre 2026

El valor real de comparar Blood, Rust y Rattle no está en elegir un ganador prematuro. Lo revelador es que los lenguajes nuevos dejaron de diseñarse pensando únicamente en cuántas teclas escribe una persona. Hoy se diseñan para responder a dos nuevas preguntas: qué tan rápido puede un agente verificar su propio cambio, y qué tan fuerte puede ser la garantía matemática de que ese código no esconde fallos graves.
