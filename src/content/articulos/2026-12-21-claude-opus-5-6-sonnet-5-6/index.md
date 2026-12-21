---
title: "Claude Opus 5.6 y Sonnet 5.6: qué cambian"
description: "Anthropic lanza Claude Opus 5.6 y Sonnet 5.6 al mismo precio: mejoras de visión, Claude 3D Builds, benchmarks y nuevos filtros."
pubDate: 2026-12-21T14:00:00-06:00
category: modelos
tags:
  - anthropic
  - claude
  - opus-5-6
  - sonnet-5-6
  - 3d-builds
heroImage: ./hero.webp
heroImageAlt: "Escultura isométrica 3D en terracota y arena junto al título Claude 5.6, referencia a 3D Builds y precios API"
heroImageCredit: "Ilustración editorial generada para TendenciasIA"
authorTakeaway: "Opus 5.6 y Sonnet 5.6 suben el techo en código, visión espacial y 3D sin subir el precio por token, y poner Sonnet 5.6 por defecto en el plan gratuito presiona fuerte al mercado. El contrapeso son los filtros de seguridad reforzados, que llegan justo tras el debate de DeClaude y conviene probar antes de mover flujos sensibles."
sources:
  - label: "Introducing Claude Opus 5.6 and Claude Sonnet 5.6 — Blog oficial de Anthropic"
    url: "https://www.anthropic.com/news/claude-opus-5-6-and-claude-sonnet-5-6"
  - label: "Anuncio oficial de Claude Opus 5.6 y Sonnet 5.6 — @claudeai en X"
    url: "https://x.com/claudeai/status/2135097185549070631"
  - label: "Expanding our safeguards on AI research — Blog oficial de Anthropic"
    url: "https://www.anthropic.com/news/expanding-our-safeguards-ai-research"
draft: false
---

El **21 de diciembre de 2026**, Anthropic publicó oficialmente **Claude Opus 5.6** y **Claude Sonnet 5.6** a través de su [anuncio oficial de la familia 5.6](https://www.anthropic.com/news/claude-opus-5-6-and-claude-sonnet-5-6) y de la [cuenta oficial de Claude en X](https://x.com/claudeai/status/2135097185549070631). La doble actualización mantiene sin cambios las tarifas por token respecto a la generación 5.5, lleva **Sonnet 5.6** como modelo predeterminado al plan gratuito y estrena **Claude 3D Builds** para crear y exportar piezas tridimensionales desde el chat.

El lanzamiento también llega tres días después de la polémica que impulsó el movimiento [DeClaude](/articulos/declaude-boicot-migracion-claude/): Opus 5.6 es el primer modelo comercial que incorpora los clasificadores conservadores de seguridad y desvío automático anunciados por la compañía.

## Opus 5.6 vs. Sonnet 5.6: precios, contexto y benchmarks

Ambos modelos comparten una ventana de contexto de **1 millón de tokens**, salida síncrona de hasta **128,000 tokens** y razonamiento adaptativo activado por defecto (con niveles de esfuerzo ajustables), pero se diferencian en costo, latencia y techo de rendimiento:

| Aspecto | Claude Opus 5.6 | Claude Sonnet 5.6 |
| --- | --- | --- |
| **ID en la API** | `claude-opus-5-6` | `claude-sonnet-5-6` |
| **Precio (entrada / salida por 1M)** | $4 / $20 USD | $2 / $10 USD |
| **FrontierCode 2.0** | 57.6% | 52.1% (supera a Opus 5.5) |
| **Terminal-Bench 4.1** | 73.0% | Orientado a tareas diarias de menor latencia |
| **Artificial Analysis Index** | 65 (líder frente a Fable 5.2 con 62 y GPT-6.3 Astra con 61) | Nivel cercano a frontera con menor costo |
| **Plan en claude.ai** | Planes de pago y API | **Modelo predeterminado en el plan Free** |

## Qué aporta cada modelo en el uso real

### Claude Opus 5.6: visión espacial, auditorías largas y simulaciones

Anthropic presenta a **Opus 5.6** como un salto claro sobre Opus 5.5 en lectura profunda de código fuente, autoverificación y comprensión visual y espacial. Está pensado para sesiones largas de varias horas (como auditorías completas de repositorios o rastreo de causas raíz), desarrollo *front-end* complejo, lectura de gráficas técnicas densas y construcción de simulaciones interactivas.

### Claude Sonnet 5.6: salto diario y nuevo modelo gratuito por defecto

**Sonnet 5.6** concentra las mejoras en el trabajo de alto volumen: corrección de errores, redacción de reportes técnicos y flujos profesionales con menor latencia y un formato conversacional más claro. Al superar a Opus 5.5 en pruebas de programación como FrontierCode 2.0 (52.1%) y convertirse en la opción base del plan gratuito de `claude.ai`, eleva de forma inmediata el piso disponible sin suscripción.

## Claude 3D Builds: diseño, simulación y exportación CAD

Apoyándose en el avance en razonamiento espacial y visión de la serie 5.6, Anthropic introdujo **Claude 3D Builds**, un nuevo tipo de artefacto interactivo integrado en el chat:

- **Generación desde lenguaje natural:** permite describir objetos físicos, organizadores a medida o piezas mecánicas móviles para obtener un modelo tridimensional funcional.
- **Pruebas físicas en la interfaz:** incluye simulaciones preliminares dentro de Claude para verificar cómo se articulan uniones móviles o cómo responde una pieza ante esfuerzos de flexión.
- **Exportación directa a fabricación y CAD:** los diseños se descargan en formatos estándar **STL** y **3MF** (listos para impresión 3D) o **STEP** para editarlos en software CAD profesional.

## Las salvaguardas que llegan tras el debate DeClaude

Anthropic explicó que retrasó el lanzamiento general de Opus 5.6 más de lo previsto para terminar de construir sus nuevas barreras contra usos de alto riesgo, en línea con la actualización publicada el 18 de diciembre en [Expanding our safeguards on AI research](https://www.anthropic.com/news/expanding-our-safeguards-ai-research).

En la práctica, los modelos 5.6 integran clasificadores estrictos orientados a cuatro frentes: biología avanzada, criptografía, ciberseguridad ofensiva o delicada (como análisis de *malware* o pruebas de penetración) y un segmento específico de investigación sobre preentrenamiento de LLM. Cuando una consulta dispara estos filtros, el sistema puede rechazarla o redirigir automáticamente la petición hacia versiones anteriores de Claude, un punto clave a revisar para equipos de seguridad informática o investigación académica antes de migrar sus flujos.

## Disponibilidad y promoción de fin de año

Tanto `claude-opus-5-6` como `claude-sonnet-5-6` ya están activos en `claude.ai`, las aplicaciones de Claude, **Claude Code**, la API de Anthropic y los principales proveedores en la nube (**AWS**, **Google Cloud Vertex AI** y **Microsoft Foundry**).

Además, Anthropic activó una promoción temporal de fin de año que **duplica los límites de uso (2x)** para los planes de pago elegibles desde el **21 de diciembre de 2026 hasta el 3 de enero de 2027**.
