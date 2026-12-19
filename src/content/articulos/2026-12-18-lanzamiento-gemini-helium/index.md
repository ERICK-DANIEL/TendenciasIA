---
title: "Google lanza Gemini Helium: más rápido, menos tokens y cinco niveles de razonamiento"
description: "Google presenta Gemini Helium (gemini-helium), sucesor de Hydrogen con contexto de 1M de tokens, 40% menos tokens de salida y el mismo precio por API."
pubDate: 2026-12-18T00:00:00Z
category: modelos
tags:
  - google
  - gemini-helium
  - modelos-ia
  - agentes
  - benchmarks
heroImage: ./hero.webp
heroImageAlt: "Imagen oficial de presentación de Gemini Helium: logotipo blanco rodeado por un halo luminoso sobre fondo borgoña oscuro"
heroImageCredit: "Google DeepMind"
heroImageCreditUrl: "https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-helium/"
authorTakeaway: "Lo más relevante de Gemini Helium no es solo subir de puntaje en benchmarks, sino bajar más de 40% los tokens de salida al mismo precio por millón que Hydrogen. Para flujos reales con subagentes y código, la eficiencia y la disciplina al editar pesan tanto como la inteligencia bruta."
sources:
  - label: "Introducing Gemini Helium — Blog oficial de Google"
    url: "https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-helium/"
  - label: "Gemini Helium — Documentación de Gemini API (Google AI Studio)"
    url: "https://ai.google.dev/gemini-api/docs/models/gemini-helium"
  - label: "Comparativa de últimos modelos Gemini — Google AI Studio"
    url: "https://ai.google.dev/gemini-api/docs/latest-model"
  - label: "Ficha del modelo Gemini Helium — Google DeepMind"
    url: "https://deepmind.google/models/model-cards/gemini-helium/"
draft: false
---

Este **18 de diciembre de 2026**, Google DeepMind anunció **Gemini Helium** (`gemini-helium`), su nuevo modelo multimodal pensado para cargas de trabajo de alto volumen, ejecución en paralelo con subagentes y tareas cotidianas complejas. Llega como sucesor directo de **Gemini Hydrogen**, manteniendo la misma tarifa base en la API pero reduciendo de forma notable la latencia y el consumo de tokens de salida.

Según la documentación oficial de Google AI Studio, Helium se posiciona como el modelo de ejecución rápida dentro de la familia actual, por debajo de **Gemini 4 Neon** y **Gemini 4 Carbon** (orientados a razonamiento profundo de frontera).

## Especificaciones y comparativa en la API

Todos los modelos de la tabla comparten una **ventana de contexto unificada de 1M de tokens** (texto, imágenes, audio, video y PDF) y hasta **64K tokens de salida por defecto** (ampliables a 1M con *long decode*), además de búsqueda de Google, ejecución de código, *function calling*, uso de computadora y salidas estructuradas:

| Modelo | Precio por 1M (entrada / salida) | Velocidad | Niveles de `thinking` |
| --- | --- | --- | --- |
| **Gemini Helium** | \$1.50 / \$7.50 | Rápida | `minimal`, `low`, `medium`, `high`*, `xhigh` |
| **Gemini 4 Neon** | \$3.00 / \$15.00 | Moderada | `low`, `medium`, `high`*, `xhigh` |
| **Gemini 4 Carbon** | \$4.00 / \$20.00 | Deliberada | `low`, `medium`*, `high` |

*\*Nivel configurado por defecto. En la API se invocan como `gemini-helium`, `gemini-4-neon` y `gemini-4-carbon`.*

Una novedad práctica para desarrolladores es el regreso del nivel **`minimal`** en `thinking`, diseñado para migrar tareas de enrutamiento sensibles a la latencia y cargas de alto volumen que antes dependían de modelos Flash anteriores.

## Menos tokens de salida y mejoras en ejecución real

El eje del anuncio de Koray Kavukcuoglu (Chief AI Architect en Google) no es solo la puntuación en evaluaciones aisladas, sino el costo total por tarea terminada:

- **Más de 40% menos tokens de salida:** en su configuración de razonamiento por defecto, Helium iguala la puntuación máxima de inteligencia de Gemini Hydrogen usando más de un 40% menos de tokens de salida.
- **20% a 30% menos costo en código en vivo:** en pruebas internas de programación en `medium`, el costo estimado baja entre 20% y 30%, mientras que en `xhigh` completa turnos de código hasta **dos veces más rápido**.
- **Mayor disciplina en repositorios existentes:** frente a Hydrogen, Google reporta una reducción superior al 50% en acciones no solicitadas, **54% menos lecturas repetidas de archivos** y **40% menos cancelaciones o reversiones** hechas por desarrolladores.

## Resultados en benchmarks publicados por Google

En la publicación oficial de lanzamiento destacan estos saltos respecto a Gemini Hydrogen:

| Evaluación | Hydrogen | Helium |
| --- | --- | --- |
| **Artificial Analysis Intelligence Index v5.1** (`xhigh`) | 50 | **55** |
| **Code Arena: WebDev** (más rápido en el top 10) | 1,699 | **1,755** (+56) |
| **AutomationBench v1.5** (Zapier, flujos multipaso) | — | **52.0%** |
| **SWE-sweep** (`xhigh`, mini-SWE) | 5.3% | **9.1%** |
| **SWE-sweep** (`xhigh`, Antigravity CLI en paralelo) | 13.5% | **18.9%** |
| **TrustyWebBench v1.8** (código seguro desde el inicio) | 1.5% | **7.5%** |
| **AA-Briefcase** (`xhigh`, entregables empresariales) | — | **1,753 Elo** (+190) |
| **HLE-Diamond** (`xhigh`, razonamiento multidominio) | 58.8% | **64.7%** |
| **Agents’ Last Exam** (tareas largas con herramientas) | 67.3% | **74.3%** |
| **GraphWalks** (contexto largo de 256K–1M tokens) | 58.5% | **86.8%** |

> En flujos multiagente, el patrón que propone Google consiste en dejar la planificación abierta a un modelo mayor como Gemini Neon mientras múltiples subagentes con Gemini Helium ejecutan búsquedas, pruebas y ediciones acotadas en paralelo.

## Disponibilidad desde hoy

Gemini Helium está desplegándose desde su anuncio en:

- **Desarrolladores y empresas:** Gemini API (`gemini-helium`), Google AI Studio, Google Antigravity y Gemini for business.
- **Usuarios finales:** app de Gemini (donde pasa a ser el modelo predeterminado para el nuevo agente de Gemini) y **AI Mode** en Google Search para suscriptores de Google AI Pro y Ultra.
- **Video nativo:** la documentación de la API señala que `gemini-helium` incorpora comprensión agéntica de video habilitada en modo automático por defecto.
