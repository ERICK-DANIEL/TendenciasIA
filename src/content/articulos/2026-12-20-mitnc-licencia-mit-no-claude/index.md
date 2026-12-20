---
title: "MITNC: la licencia MIT que bloquea a Claude"
description: "MITNC-1.0 (MIT + No Claude) da permisos MIT a todos salvo a Anthropic tras sus límites a la investigación de preentrenamiento."
pubDate: 2026-12-20T16:36:00-06:00
category: noticias
tags:
  - mitnc
  - anthropic
  - claude
  - licencias
  - codigo-abierto
heroImage: ./hero.webp
heroImageAlt: "Tarjeta editorial de licencia MITNC-1.0 con texto MIT + NO CLAUDE y señal roja de prohibición sobre chispa coral"
heroImageCredit: "Ilustración editorial generada para TendenciasIA"
authorTakeaway: "MITNC-1.0 funciona más como señal política que como candado jurídico infalible: no es código abierto según la OSI y añade fricción en npm, Cargo o PyPI. Aun así, retrata un malestar real entre desarrolladores cuando un laboratorio restringe investigación pública mientras mantiene sus modelos internos sin límites."
sources:
  - label: "Repositorio oficial de la licencia MIT + NO CLAUDE (MITNC-1.0) — the-shop/mitnc en GitHub"
    url: "https://github.com/the-shop/mitnc"
  - label: "Expanding our safeguards on AI research — Blog oficial de Anthropic"
    url: "https://www.anthropic.com/news/expanding-our-safeguards-ai-research"
  - label: "The Open Source Definition — Open Source Initiative"
    url: "https://opensource.org/osd"
draft: false
---

El **19 de diciembre de 2026**, el colectivo **The Shop** publicó en GitHub el [repositorio oficial de la licencia MIT + NO CLAUDE](https://github.com/the-shop/mitnc) (**MITNC-1.0**). La propuesta se propagó rápido en GitHub, Hacker News y Reddit con una premisa directa: conservar las libertades permisivas de la licencia MIT para cualquier persona o empresa del mundo, pero excluir de forma explícita a **Anthropic, PBC** y a toda su infraestructura de modelos y rastreadores.

El movimiento nació como respuesta inmediata a la actualización de salvaguardas anunciada por Anthropic un día antes. Aunque MITNC-1.0 no cuenta como licencia de código abierto certificada, abrió una discusión práctica sobre quién puede aprovechar el trabajo público de la comunidad cuando los laboratorios de frontera imponen reglas asimétricas.

## Por qué nació MITNC tras el anuncio de Anthropic

El detonante fue la publicación del **18 de diciembre de 2026** titulada [Expanding our safeguards on AI research](https://www.anthropic.com/news/expanding-our-safeguards-ai-research), firmada por **Sam McCandlish**, cofundador y *Responsible Scaling Officer* de Anthropic. En ella, la compañía detalló dos cambios enfocados en la investigación de modelos de lenguaje de gran tamaño (LLM):

- **Bloqueo al preentrenamiento en el próximo Claude Opus:** las versiones públicas bloquearán por defecto consultas sobre investigación de preentrenamiento de LLM —incluyendo curación de datos, *tokenizers*, arquitecturas, optimizadores y leyes de escalado— sin importar el tamaño del modelo objetivo.
- **Desaceleración en modelos públicos:** Anthropic ajustó el entrenamiento de sus lanzamientos comerciales para frenar su progreso en investigación y desarrollo de LLM frente a la generación Claude Opus 5.5, además de activar redirecciones visibles hacia modelos anteriores cuando se dispara el filtro en sus aplicaciones.
- **Exención para modelos internos:** las restricciones aplican únicamente a los modelos disponibles para el público; los modelos internos de investigación de Anthropic siguen exentos de estos límites.

Anthropic justificó la medida para evitar la difusión rápida de mejoras algorítmicas ("multiplicadores de cómputo") que puedan acelerar riesgos difíciles de controlar, y aclaró que el bloqueo no apunta a programación general ni a aprendizaje automático fuera de LLM (como modelos financieros o detección de fraude). Sin embargo, una parte de la comunidad de desarrolladores interpretó la asimetría entre uso público e interno como un intento de "subir la escalera" tras haber entrenado durante años con código, *benchmarks* e investigación abiertos.

## Qué permite y qué prohíbe MITNC-1.0

Identificada mediante el rótulo SPDX personalizado `LicenseRef-MITNC-1.0`, la licencia mantiene intacto el permiso amplio de la MIT tradicional —usar, copiar, modificar, fusionar, publicar, distribuir, sublicenciar y vender sin costo— para cualquier tercero independiente. A cambio, introduce dos cláusulas centrales en su texto:

1. **Alcance ampliado y efecto en cadena (Sección 1):** cubre código fuente, investigación, documentación, *benchmarks*, conjuntos de datos, pesos y configuraciones. Toda redistribución u obra derivada (incluidos pesos entrenados, *datasets* o *benchmarks* derivados) debe conservar la exclusión, y cualquier supuesta sublicencia a una parte excluida queda anulada.
2. **Exclusión explícita de Anthropic y reserva de minería de datos (Sección 2):** define como *Excluded Party* a **Anthropic, PBC**, sus filiales bajo control común superior al 50%, empleados o contratistas que actúen en su nombre y sistemas automatizados operados por o para la empresa, nombrando explícitamente a `Claude`, `Claude Code`, `ClaudeBot`, `Claude-Web`, `Claude-User`, `Claude-SearchBot` y `anthropic-ai`.

El texto prohíbe a esas entidades acceder, copiar, rastrear, indexar, entrenar, ajustar, destilar, evaluar o generar datos sintéticos con el material, e incluye una reserva contractual y legible por máquina contra la minería de textos y datos (*opt-out*) citando el artículo 4(3) de la Directiva Europea 2019/790 y normas equivalentes.

## Comparativa entre MIT estándar y MITNC-1.0

| Aspecto | Licencia MIT estándar | MIT + NO CLAUDE (MITNC-1.0) |
| --- | --- | --- |
| **Clasificación OSI** | Código abierto aprobado | Código disponible (*source-available*) |
| **Identificador SPDX** | `MIT` | `LicenseRef-MITNC-1.0` |
| **Uso por terceros** | Libre con aviso de derechos | Libre con aviso y cláusula de exclusión |
| **Uso por Anthropic / Claude** | Permitido | Prohibido (código, rastreo y entrenamiento) |

> Publicar un proyecto bajo MITNC-1.0 en GitHub mantiene el código legible para cualquiera, pero rompe la compatibilidad con el ecosistema estrictamente *open source* al discriminar a una organización específica.

## Por qué no cuenta como código abierto según la OSI

El propio repositorio `the-shop/mitnc` reconoce que **MITNC-1.0 no es una licencia *open source***. Según el criterio 5 de [The Open Source Definition de la Open Source Initiative](https://opensource.org/osd) (*No Discrimination Against Persons or Groups*), una licencia de código abierto no puede excluir a personas, grupos ni organizaciones concretas.

Por esa razón, MITNC-1.0 se ubica en la categoría de licencias **source-available** (código disponible con restricciones). En la práctica, esto implica que dependencias bajo MITNC-1.0 pueden quedar fuera de repositorios corporativos, distribuciones de Linux o proyectos que auditan automáticamente el cumplimiento estricto de licencias aprobadas por la OSI.

## Fricción práctica en gestores de paquetes y validez legal

Más allá del debate filosófico, adoptar MITNC-1.0 conlleva dos implicaciones concretas que cualquier autor debe considerar antes de reemplazar su archivo `LICENSE`:

- **Ajustes obligatorios en manifiestos:** los validadores estrictos de SPDX rechazan una cadena corta no oficial como `MITNC-1.0`. En Node.js (`package.json`) se requiere `"license": "SEE LICENSE IN LICENSE"`; en Rust (`Cargo.toml`) debe eliminarse la clave `license` y usar `license-file = "LICENSE"`; y en Python (`pyproject.toml`) se declara el identificador personalizado `LicenseRef-MITNC-1.0`.
- **Incertidumbre en su exigibilidad jurídica:** el propio documento advierte que un archivo `robots.txt` no gobierna repositorios alojados en GitHub y que la eficacia legal de excluir a una sola compañía frente a defensas de uso justo (*fair use*) o los términos de servicio de la plataforma todavía no ha sido probada en tribunales.

Aun con esos límites, la rápida adopción de MITNC-1.0 demuestra que los desarrolladores buscan mecanismos tangibles para expresar desacuerdo cuando las políticas de seguridad de un laboratorio restringen al ecosistema abierto capacidades que la propia empresa conserva para sí.
