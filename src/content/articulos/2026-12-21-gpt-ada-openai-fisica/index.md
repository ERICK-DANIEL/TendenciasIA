---
title: "GPT-Ada: el modelo de OpenAI para física"
description: "OpenAI presenta GPT-Ada dentro de Voyager: su modelo para física teórica, los dos preprints que apoyó y cómo funciona su acceso."
pubDate: 2026-12-21T13:15:00-06:00
category: modelos
tags:
  - openai
  - gpt-ada
  - voyager
  - fisica
  - razonamiento
heroImage: ./hero.webp
heroImageAlt: "Retícula espaciotemporal curvada sobre fondo cósmico oscuro junto al título GPT-Ada y la marca GPQA Diamond 96.97%"
heroImageCredit: "Ilustración editorial generada para TendenciasIA"
authorTakeaway: "GPT-Ada marca un cambio claro en cómo OpenAI despliega sus modelos más capaces: en lugar de lanzarlos primero en ChatGPT, los estrena en acceso cerrado (Voyager) para ciencia e ingeniería pesada. Que apoye dos preprints de teoría M y retículas quirales impresiona, aunque todavía falta la revisión por pares para medir su impacto real."
sources:
  - label: "GPT-Ada en física teórica — Blog oficial de OpenAI"
    url: "https://openai.com/index/gpt-ada-physics/"
  - label: "Introducing OpenAI Voyager and GPT-Ada — Blog oficial de OpenAI"
    url: "https://openai.com/index/introducing-openai-voyager-and-gpt-ada/"
  - label: "A Frontier de Sitter model in M theory (arXiv:2612.30255) — G. Bruno De Luca, Eva Silverstein y Gonzalo Torroba"
    url: "https://arxiv.org/abs/2612.30255"
  - label: "A gauge-invariant measure for lattice chiral fermions (arXiv:2610.09093) — Nathaniel Craig"
    url: "https://arxiv.org/abs/2610.09093"
draft: false
---

El **21 de diciembre de 2026**, OpenAI presentó **GPT-Ada**, un modelo de razonamiento de frontera bautizado en honor a la matemática **Ada Lovelace** y diseñado para proyectos largos de ciencia e ingeniería de alta complejidad. A diferencia de los lanzamientos habituales de la compañía, el anuncio no llegó acompañado de un botón nuevo en ChatGPT, sino de dos publicaciones paralelas: el estreno del programa por invitación [OpenAI Voyager](https://openai.com/index/introducing-openai-voyager-and-gpt-ada/) y una entrada técnica dedicada a [GPT-Ada en física teórica](https://openai.com/index/gpt-ada-physics/).

Para mostrar hasta dónde llega el modelo fuera de pruebas sintéticas, OpenAI documentó su participación en dos *preprints* que abordan problemas abiertos desde hace décadas en cosmología y física de partículas.

## Qué es GPT-Ada y por qué debuta en OpenAI Voyager

GPT-Ada es un modelo entrenado con aprendizaje por refuerzo para razonamiento sostenido y orquestación técnica de largo alcance. Según la adenda a la *System Card* de la familia GPT-6.3 Astra publicada por OpenAI, el modelo alcanza **96.97%** en **GPQA Diamond** sin herramientas externas, una prueba de ciencia a nivel de posgrado en física, química y biología.

Más allá de la física teórica, OpenAI señala que las pruebas iniciales de GPT-Ada apuntan a tareas técnicas especializadas como diseño de chips, optimización de *kernels*, ingeniería de software compleja, desarrollo de videojuegos y modelado cuantitativo. Precisamente por su perfil técnico y sus umbrales de seguridad, la empresa decidió estrenarlo dentro de **OpenAI Voyager**, un programa de acceso anticipado bajo evaluación caso por caso para socios empresariales y grupos de investigación.

## Los dos problemas de física teórica que ayudó a atacar

En su reporte sobre física, OpenAI detalló dos investigaciones recientes en las que físicos teóricos trabajaron con GPT-Ada para generar construcciones candidatas, demostraciones matemáticas y código numérico.

### Cosmología en teoría M: un universo en expansión acelerada

El primer trabajo, firmado por **G. Bruno De Luca**, **Eva Silverstein** y **Gonzalo Torroba** en [A Frontier de Sitter model in M theory (arXiv:2612.30255)](https://arxiv.org/abs/2612.30255), aborda un reto clásico de la física de cuerdas y la teoría M: construir un modelo explícito y metaestable de un universo con expansión acelerada (espacio *de Sitter*).

El equipo utilizó la **fuerza de Casimir** (originada por fluctuaciones cuánticas del vacío) para equilibrar la dinámica del sistema y describir lo que presentan como el modelo más simple hasta ahora de expansión acelerada estable dentro de la teoría M. GPT-Ada colaboró proponiendo variantes de la construcción, verificando pasos analíticos y generando código numérico de apoyo.

### El Modelo Estándar en una retícula espacial

El segundo caso corresponde a **Nathaniel Craig** (profesor en UC Santa Barbara y el Instituto Kavli de Física Teórica, además de científico visitante en OpenAI), quien continúa una línea de investigación abierta en su trabajo previo [A gauge-invariant measure for lattice chiral fermions (arXiv:2610.09093)](https://arxiv.org/abs/2610.09093).

El obstáculo de fondo tiene más de medio siglo: al discretizar el espacio para simular en computadora teorías quirales como el Modelo Estándar (el llamado problema de la quiralidad o *handedness*), suelen aparecer partículas espejo no deseadas (*doublers*) que distorsionan las leyes físicas reales. En su nuevo *preprint* sobre una formulación hamiltoniana en 3+1 dimensiones (retícula espacial con tiempo continuo), Craig diseñó interacciones que suprimen esas partículas sobrantes sin romper las leyes de fuerza, apoyándose en GPT-Ada para redactar pruebas técnicas, revisar estabilidad y asistir en la formalización.

## Cómo se reparte el trabajo entre físicos y modelo

OpenAI insiste en un matiz importante: GPT-Ada no produjo descubrimientos autónomos sin supervisión. El avance surgió de un ciclo de trabajo dividido con claridad entre dirección científica humana y ejecución asistida:

```flow
{
  "label": "División del trabajo entre físicos humanos y GPT-Ada",
  "steps": [
    {
      "number": "01",
      "kicker": "Dirección humana",
      "title": "Físicos teóricos",
      "summary": "Definen el problema, formulan la estrategia física, filtran callejones sin salida y validan cada resultado.",
      "meta": "Hipótesis · Criterio"
    },
    {
      "number": "02",
      "kicker": "Asistencia de frontera",
      "title": "GPT-Ada",
      "summary": "Propone construcciones candidatas, desarrolla demostraciones largas y escribe código numérico de prueba.",
      "meta": "Pruebas · Código",
      "highlight": true
    }
  ]
}
```

## Dónde está disponible GPT-Ada hoy

A diferencia de modelos recientes orientados al público general, el acceso a GPT-Ada permanece acotado a entornos controlados:

| Canal | Estado actual | Condiciones de acceso |
| --- | --- | --- |
| **ChatGPT** | No disponible | Sin acceso para cuentas de consumo o planes estándar |
| **API pública de OpenAI** | No disponible | No figura en el catálogo abierto para desarrolladores |
| **OpenAI Voyager** | Vista previa cerrada | Solo por invitación para empresas y centros de investigación evaluados caso por caso |
| **GitHub Copilot** | Vista previa privada | Acceso limitado para organizaciones seleccionadas en planes Business y Enterprise |

OpenAI indicó que parte de las mejoras de razonamiento de GPT-Ada podrían integrarse más adelante en modelos públicos de próxima generación, aunque el modelo original seguirá reservado a canales restringidos por ahora.

## Qué conviene leer con cautela

Aunque el anuncio refuerza el giro de los laboratorios de frontera hacia la ciencia asistida por IA, conviene separar el avance real de las lecturas exageradas:

- **Ambos estudios son preprints sin revisión por pares:** tanto la construcción en teoría M como la formulación hamiltoniana en retícula aún deben pasar el escrutinio independiente de la comunidad de física teórica.
- **Asistente especializado, no científico autónomo:** en los dos casos, físicos expertos eligieron las ideas de partida y detectaron qué derivaciones tenían sentido físico real.
- **Brecha de acceso:** al quedar fuera de ChatGPT y la API pública, investigadores independientes fuera del programa Voyager no pueden replicar todavía las pruebas directamente con el mismo modelo.
