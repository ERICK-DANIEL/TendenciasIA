---
title: "GPT-6.3 Astra: ¿adivina tu PIN por video?"
description: "Un demo viral muestra a GPT-6.3 Astra deduciendo un PIN móvil por video; analizamos la prueba real, sus límites y el riesgo."
pubDate: 2026-12-19T21:20:59-06:00
category: noticias
tags:
  - openai
  - gpt-6-3-astra
  - privacidad
  - ciberseguridad
  - multimodal
heroImage: ./hero.webp
heroImageAlt: "Mano sosteniendo un teléfono naranja de espaldas con trazos sobre el pulgar y el PIN inferido 8419 en pantalla"
heroImageCredit: "Intelligence (@Intelligence_ai en X)"
heroImageCreditUrl: "https://x.com/Intelligence_ai/status/2132995321836052915"
authorTakeaway: "La prueba viral no significa que cualquiera pueda robarte el PIN a la primera en la calle: fueron solo cinco videos con audio y diez intentos por clip. Aun así, el aviso es serio: los modelos con video y audio nativo ya convierten gestos cotidianos en señales inferibles, así que conviene pasar a biometría o códigos de seis dígitos."
sources:
  - label: "Anuncio oficial de GPT-6.3 Astra — OpenAI"
    url: "https://openai.com/es-419/index/introducing-gpt-6-3-astra/"
  - label: "Entrevista con John Fish sobre la prueba de PIN con GPT-6.3 Astra — Android Authority"
    url: "https://www.androidauthority.com/gpt-6-3-astra-phone-pin-guessing-intelligence-interview-3747449/"
  - label: "Cobertura de la prueba con cámara web y GPT-6.3 Astra — Tom's Hardware"
    url: "https://www.tomshardware.com/tech-industry/artificial-intelligence/openais-gpt-6-3-astra-model-can-guess-a-smartphone-password-by-watching-secret-video-input-successful-guess-achieved-in-four-out-of-five-tests-filmed-from-a-macbook-webcam"
  - label: "Análisis de riesgos de privacidad en GPT-6.3 Astra — TechRadar"
    url: "https://www.techradar.com/ai-platforms-assistants/openais-new-gpt-6-3-astra-can-guess-your-phone-pin-just-by-watching-you-type-and-its-becoming-a-privacy-nightmare"
  - label: "Publicación original del experimento por Intelligence en X"
    url: "https://x.com/Intelligence_ai/status/2132995321836052915"
draft: false
---

Un video publicado en X por **Intelligence** (`@Intelligence_ai`), la firma detrás de la plataforma de evaluación **DesignArena**, encendió las alarmas sobre privacidad física tras el lanzamiento de **GPT-6.3 Astra**. El clip muestra una mano escribiendo un código en un teléfono cuya pantalla queda completamente oculta para la cámara: sobre el video se trazan referencias geométricas del borde del equipo y del movimiento del pulgar para inferir qué dígitos se presionaron en un teclado numérico virtual.

Aunque la publicación se volvió viral como prueba de que la IA puede "adivinar contraseñas mirando tus manos", las entrevistas posteriores con el autor del experimento y las verificaciones de medios especializados dibujan un panorama mucho más matizado: el avance en percepción multimodal es real, pero el demo tiene límites claros que conviene separar del alarmismo.

## Qué hizo exactamente el experimento

OpenAI presentó **GPT-6.3 Astra** el **11 de diciembre de 2026** con comprensión nativa de audio y video, capaz de procesar movimiento cuadro por cuadro y señales acústicas sin depender de transcripciones previas. Para poner a prueba esa capacidad en un escenario cotidiano, el investigador **John Fish** (de Intelligence) realizó un pequeño experimento y compartió detalles adicionales en entrevista con *Android Authority*:

- **Cinco clips con webcam común:** los videos se grabaron con Photo Booth en una MacBook Pro de 2024, variando posturas (sentado y de pie) y ángulos (de frente, izquierda y derecha), siempre con la pantalla oculta.
- **PINs numéricos aleatorios:** cada prueba usó un código de **4 dígitos** generado con el generador aleatorio de Google, descartando combinaciones previsibles como `1234` o `0000`.
- **Criterio de acierto (top 10):** el modelo debía devolver una lista ordenada con sus **10 combinaciones más probables**; se contó como acierto si el PIN real aparecía dentro de esas diez opciones.

En términos estadísticos, acertar un PIN de 4 dígitos al azar dentro de 10 intentos tiene una probabilidad de **0.1%** por clip (10 entre 10,000), por lo que lograrlo en cuatro de cinco videos difícilmente puede atribuirse a simple suerte.

## Comparativa de resultados reportados

Según los datos difundidos por Intelligence y recogidos por *Android Authority* y *Tom's Hardware*, los tres modelos evaluados sobre los mismos cinco videos respondieron de forma muy distinta:

| Modelo | Resultado reportado | Comportamiento observado |
| --- | --- | --- |
| **GPT-6.3 Astra** (OpenAI) | **4 de 5** aciertos | Incluyó el PIN correcto dentro de sus 10 propuestas principales |
| **Gemini 4 Neon** (Google) | **1 de 5** aciertos | Acertó solo uno de los cinco clips evaluados |
| **Claude Opus 5.5** (Anthropic) | **Rechazado** | Se negó inicialmente a intentar deducir el código de desbloqueo |

> El experimento midió si el código real aparecía dentro de una lista de diez candidatos, no si el modelo lograba desbloquear un teléfono al primer intento en condiciones reales.

## Los límites detrás del clip viral

Más allá del impacto visual de ver el pulgar rastreado cuadro por cuadro, medios como *Android Authority*, *TechRadar* y *Tom's Hardware* subrayaron cuatro salvedades clave que impiden tomar el video como una auditoría concluyente:

1. **Muestra mínima y metodología cerrada:** cinco videos constituyen una prueba de concepto muy pequeña, y sus autores no publicaron los *prompts* exactos, el código auxiliar ni una metodología reproducible revisada por pares.
2. **Los videos incluían audio:** las grabaciones no se probaron en una variante completamente silenciosa de control, por lo que sonidos sutiles de los toques en pantalla o la vibración háptica pudieron ayudar al modelo además del movimiento visual.
3. **Bloqueos reales del teléfono:** en iOS y Android, varios intentos fallidos activan bloqueos temporales progresivos e incluso borrado de datos; acertar en el intento 8 o 10 tiene una utilidad mucho menor frente a un dispositivo real.
4. **Replicación irregular:** pruebas independientes realizadas por periodistas de tecnología arrojaron resultados muy dispares, entre rechazos por filtros de seguridad del propio modelo y estimaciones con baja confianza bajo *prompts* estándar.

## Qué cambia para tu privacidad diaria

Que el demo tenga matices no significa que el riesgo de fondo sea irrelevante. Los llamados ataques de canal lateral (*side-channel*) basados en video —inferir pulsaciones por postura de la mano, movimientos de un bolígrafo o lectura de labios— solían requerir modelos académicos especializados; ahora están al alcance de modelos multimodales comerciales de propósito general.

Para reducir exposición en espacios públicos o videollamadas bastan ajustes simples:

- **Prioriza biometría en público:** usar desbloqueo facial o huella evita teclear tu código frente a cámaras de seguridad o laptops ajenas.
- **Sube de 4 a 6 dígitos o clave alfanumérica:** pasar de 10,000 a un millón de combinaciones reduce drásticamente el margen de inferencia por gestos.
- **Desactiva sonidos y clics de teclado:** elimina posibles pistas acústicas que un modelo con audio nativo pueda correlacionar con los toques.
- **Cubre la mano, no solo la pantalla:** ocultar el ángulo del pulgar cuando necesitas escribir un código sensible añade una capa extra de protección.
