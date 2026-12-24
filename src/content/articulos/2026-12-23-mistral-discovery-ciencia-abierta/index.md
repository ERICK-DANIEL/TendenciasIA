---
title: "Mistral Discovery: IA abierta para la ciencia"
description: "Mistral lanza Mistral Discovery, su equipo de ciencia abierta con CERN, CNRS y ASML, y modelos abiertos de física y matemáticas."
pubDate: 2026-12-23T22:55:00-06:00
category: noticias
tags:
  - mistral
  - ciencia-abierta
  - fisica
  - matematicas
  - modelos-abiertos
heroImage: ./hero.webp
heroImageAlt: "Cuadrícula verde oscuro con trazas naranjas de colisión cuántica, etiqueta Ciencia Abierta 2026 y Mistral Discovery"
heroImageCredit: "Ilustración editorial generada para TendenciasIA"
authorTakeaway: "Mistral Discovery plantea el contrapeso más claro al enfoque cerrado en IA científica: mientras otros laboratorios reservan sus modelos de física tras programas por invitación, Mistral apuesta por pesos abiertos, trazas de razonamiento y alianzas públicas con el CERN y el CNRS. El examen real será sostener esa apertura cuando escale el costo de cómputo."
sources:
  - label: "Mistral Discovery: Frontier AI in the hands of scientists — Blog oficial de Mistral AI"
    url: "https://mistral.ai/news/mistral-discovery/"
  - label: "Large scale spectroscopy of quantum matter with quasiparticle neural quantum states (arXiv:2612.08449) — Niccolò Baldelli y Filippo Vicentini"
    url: "https://arxiv.org/abs/2612.08449"
  - label: "Fidelity susceptibility across the long-range Ising phase diagram from Foundation Neural Quantum States (arXiv:2612.15105) — Ahmedeo Shokry et al."
    url: "https://arxiv.org/abs/2612.15105"
  - label: "One-Way Coupling via Patchwise Adaptive Normalization in Transformer Surrogates (arXiv:2610.14687) — Emmanuel Gottlob et al."
    url: "https://arxiv.org/abs/2610.14687"
draft: false
---

El **22 de diciembre de 2026**, Mistral AI anunció [Mistral Discovery en su blog oficial](https://mistral.ai/news/mistral-discovery/), una división dedicada a la ciencia abierta que reúne científicos de dominio, investigadores de inteligencia artificial e ingenieros para atacar problemas fundamentales de física, matemáticas, química, ciencia de materiales, biología y medicina.

Inspirado en el espíritu colaborativo de los históricos **Bell Labs**, el grupo operó en silencio durante los últimos meses con cerca de una docena de especialistas respaldados por la infraestructura de cómputo de Mistral. Su doble mandato es claro: llevar herramientas de IA de frontera directo a las manos de la comunidad científica y usar problemas reales de investigación para moldear la próxima generación de modelos abiertos.

## Por qué Mistral habla de soberanía científica

El anuncio llega en un momento de contraste marcado dentro de la industria. Apenas un día antes, OpenAI mostró [GPT-Ada de OpenAI para física teórica](/articulos/gpt-ada-openai-fisica/) bajo un esquema cerrado y solo por invitación. Frente a ese modelo, Mistral enmarca su iniciativa como una defensa de la **soberanía científica**: evitar que un puñado de empresas cerradas actúe como aduana sobre qué pueden investigar las universidades y laboratorios públicos.

Para que los hallazgos puedan auditarse y reproducirse, Mistral Discovery se comprometió a liberar de forma periódica cuatro tipos de recursos:

- **Modelos de pesos abiertos:** sistemas que cualquier centro de investigación puede descargar, inspeccionar y ejecutar en sus propios servidores sin depender de una API cerrada.
- **Trazas de razonamiento (*thinking traces*):** el desarrollo paso a paso que siguió un modelo para llegar a una demostración o hipótesis, clave para detectar errores lógicos.
- **Conjuntos de datos abiertos:** colecciones curadas junto a instituciones públicas para entrenar y medir modelos en matemáticas y ciencias exactas.
- **Metodologías y arquitecturas de simulación:** código y diseños neuronales diseñados para el mundo físico, no solo para generar texto.

## Cifras clave en matemáticas y física con pesos abiertos

Durante sus primeros meses de trabajo, el equipo de Discovery ayudó a reforzar las capacidades de razonamiento científico de **Mistral 5 Flash** y **Mistral 5 Nano**, los modelos abiertos de arquitectura *Mixture-of-Experts* (una técnica que activa solo una fracción de las neuronas en cada consulta para ahorrar cómputo) lanzados en diciembre junto con NVIDIA y la Nemotron Coalition.

Mistral 5 Flash suma **422 mil millones de parámetros totales** (24 mil millones activos por token), mientras que Mistral 5 Nano cuenta con **95 mil millones totales** (alrededor de 6.7 mil millones activos), lo bastante ligero para correr en equipos locales. Con esa base, Mistral destacó tres resultados recientes en matemáticas de alto nivel:

```flow
{
  "variant": "metrics",
  "label": "Resultados matemáticos destacados por Mistral Discovery con Mistral 5 Flash y Nano",
  "steps": [
    {
      "number": "42/42",
      "kicker": "Mistral 5 Flash · IMO",
      "title": "Puntaje perfecto por menos de $1",
      "summary": "Resolvió todos los problemas de la Olimpiada Internacional de Matemáticas con un costo de ejecución inferior a un dólar.",
      "meta": "Pesos abiertos · MoE 422B",
      "highlight": true
    },
    {
      "number": "4",
      "kicker": "Mistral 5 Nano · Erdős",
      "title": "Problemas de Erdős en una laptop",
      "summary": "El modelo compacto generó soluciones para cuatro problemas de Paul Erdős corriendo en una laptop de estudiante por menos de 3 dólares.",
      "meta": "Ejecución local · MoE 95B"
    },
    {
      "number": "11/12",
      "kicker": "Flash y Nano · Putnam",
      "title": "Liderazgo en pruebas abiertas",
      "summary": "Ambos modelos resolvieron 11 de 12 problemas en Putnam y lideran entre pesos abiertos en CritPt (física) y RiemannBench.",
      "meta": "Razonamiento científico"
    }
  ]
}
```

Más allá de las calificaciones en **CritPt** (una evaluación de física a nivel de investigación) y **RiemannBench** (matemáticas avanzadas), el mensaje práctico de Mistral es económico: ejecutar razonamiento científico de frontera ya no exige necesariamente presupuestos millonarios ni contratos exclusivos con nubes cerradas.

## Simuladores físicos y primeros estudios en arXiv

Mistral Discovery insiste en que los modelos de lenguaje son solo una parte de la ecuación. Gran parte de la ciencia moderna depende de simular cómo se comportan átomos, moléculas, fluidos o materiales bajo condiciones extremas, cálculos que hoy consumen semanas en supercomputadoras.

Para atacar ese cuello de botella, el equipo desarrolla redes neuronales conscientes de la física con aplicaciones potenciales en energía limpia, descubrimiento de fármacos e ingeniería química. Como primera muestra verificable, Mistral compartió tres *preprints* (artículos científicos públicos previos a la revisión formal por pares) realizados junto a socios académicos e industriales:

1. **Espectroscopia de materia cuántica:** junto a la École Polytechnique, Niccolò Baldelli y Filippo Vicentini presentaron en [Large scale spectroscopy of quantum matter (arXiv:2612.08449)](https://arxiv.org/abs/2612.08449) arquitecturas de estados cuánticos neuronales para estudiar dinámicas a gran escala.
2. **Fases cuánticas y simuladores atómicos:** en una segunda colaboración con la École Polytechnique, Ahmedeo Shokry, Alessandro Santini, Guido Giachetti y Filippo Vicentini publicaron [Fidelity susceptibility from Foundation Neural Quantum States (arXiv:2612.15105)](https://arxiv.org/abs/2612.15105) sobre el diagrama de fases de sistemas cuánticos de largo alcance.
3. **Pronóstico de fluidos y presión con ASML:** el equipo de Ciencia Aplicada de Mistral y especialistas de ASML publicaron [One-Way Coupling in Transformer Surrogates (arXiv:2610.14687)](https://arxiv.org/abs/2610.14687), un modelo basado en *transformers* que estima campos de presión y velocidad a partir de propiedades de materiales reduciendo de forma notable el costo de cálculo.

## Alianzas científicas del CERN a la industria

En lugar de construir un laboratorio aislado, Mistral Discovery articula acuerdos con centros públicos de investigación europeos y fabricantes tecnológicos que ya manejan datos físicos a gran escala:

| Socio | Enfoque de la colaboración | Objetivo práctico |
| --- | --- | --- |
| **CERN** | Declaración de intención (octubre de 2026) para entrenar un *Large Physics Model* con miles de millones de colisiones simuladas del LHC | Reconstruir trayectorias, detectar señales anómalas y evaluar futuros detectores |
| **CNRS e Inria** | Trabajo conjunto con matemáticos internacionales en ciencia abierta | Construir un conjunto de datos matemáticos abierto y auditable |
| **École Polytechnique y ENS** | Vínculos docentes en París, estudiantes visitantes y *preprints* conjuntos | Diseñar redes neuronales para materia cuántica y simuladores atómicos |
| **ASML y Samsung** | Modelos *transformer* de simulación física y herramientas industriales | Acelerar cálculos de materiales, fluidos e ingeniería avanzada |

## Qué sigue y qué conviene leer con cautela

Mistral Discovery está en plena fase de expansión y abrió convocatorias para incorporar especialistas en física, química, ciencia de materiales, matemáticas, biología, medicina e investigación en modelos de lenguaje. Aun así, conviene mantener tres matices claros al evaluar el anuncio:

- **Preprints pendientes de revisión por pares:** tanto los estudios de física cuántica y fluidos como las soluciones atribuidas a problemas de Erdős deben pasar por el escrutinio independiente de la comunidad científica.
- **Un equipo todavía joven:** partir de una docena de investigadores y escalar hacia áreas tan distintas como la medicina, la física de partículas y la ciencia de materiales tomará tiempo y coordinación sostenida.
- **La prueba económica de la apertura:** liberar modelos, conjuntos de datos y trazas de razonamiento facilita la auditoría y reduce barreras para universidades, pero obliga a Mistral a sostener altos costos de entrenamiento en un mercado dominado por competidores cerrados.

Con Mistral Discovery, la carrera por la IA científica deja de tratarse únicamente de quién consigue el puntaje más alto en un examen y abre un debate más profundo: si las herramientas del próximo ciclo de descubrimientos serán infraestructura abierta para la ciencia o un servicio cerrado al que solo acceden unos pocos.
