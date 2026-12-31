---
title: "tinyasr: modelo de voz local de Telegram"
description: "Telegram libera tinyasr, un modelo de reconocimiento de voz local en 75 idiomas de tan solo 34 MB de espacio."
pubDate: 2026-12-30T20:00:26-06:00
category: modelos
tags:
  - tinyasr
  - telegram
  - reconocimiento-de-voz
  - codigo-abierto
  - ia-local
heroImage: ./hero.webp
heroImageAlt: "Plano editorial en azul Prusia con el título tinyasr, etiquetas 75 IDIOMAS INT4 y 34 MiB, y una onda de voz comprimida"
heroImageCredit: "Ilustración editorial generada para TendenciasIA"
authorTakeaway: "Lo más interesante de tinyasr no es solo que pese alrededor de 34 MB, sino que Telegram lo haya hecho realmente usable: transcripción en vivo, puntuación, detección de idioma y licencia abierta Apache 2.0 tras escuchar a la comunidad. Si buscas voz a texto privada sin tarjeta gráfica ni cuotas en la nube, es el nuevo punto de partida a probar."
sources:
  - label: "Repositorio oficial dkaraush/tinyasr — GitHub"
    url: "https://github.com/dkaraush/tinyasr"
  - label: "Modelos TelegramMessenger/TinyASR — Hugging Face"
    url: "https://huggingface.co/TelegramMessenger/TinyASR"
  - label: "Demo web en WebAssembly — tinyasr"
    url: "https://dkaraush.github.io/tinyasr/web/"
  - label: "Benchmarks interactivos — tinyasr"
    url: "https://dkaraush.github.io/tinyasr/benchmark.html"
draft: false
---

**Telegram** liberó en código abierto **tinyasr**, su sistema para convertir voz en texto directamente en tu teléfono, computadora o navegador. La gran ventaja es que todo ocurre de forma local: los audios nunca salen del dispositivo y no hace falta una tarjeta gráfica potente ni conexión a internet.

Creado por Dmytro Karaush y publicado en el [repositorio oficial dkaraush/tinyasr en GitHub](https://github.com/dkaraush/tinyasr) junto con los archivos del modelo en [TelegramMessenger/TinyASR en Hugging Face](https://huggingface.co/TelegramMessenger/TinyASR), este motor ya se usa dentro de Telegram y ataca un problema muy común: los modelos precisos suelen pesar gigabytes, mientras que los ligeros cometen demasiados errores.

## Cómo logra ser tan pequeño y rápido

En vez de obligarte a descargar un archivo enorme con todos los idiomas del mundo, tinyasr divide sus **75 idiomas y variantes** en paquetes separados de entre **30 y 38 MB** (alrededor de **34 MB** en la comparativa oficial). Así solo bajas el idioma que necesitas.

El motor está escrito en **Rust** y puede ejecutarse tanto en aplicaciones móviles y de escritorio como directo en el navegador web. Tres decisiones simples explican por qué pesa tan poco sin volverse lento:

- **Diseñado solo para voz:** en lugar de reciclar un modelo gigante pensado para muchas tareas, usa una arquitectura compacta especializada en escuchar habla continua (de la familia *Zipformer*).
- **Comprimido incluso al funcionar:** el modelo guarda sus pesos en 4 bits mientras transcribe, así que apenas ocupa entre **40 y 46 MB de memoria RAM** en lugar de inflarse al abrirlo.
- **Optimizado para procesadores comunes:** aprovecha directamente el procesador de celulares, laptops y navegadores modernos, lo que evita depender de servidores o tarjetas gráficas.

Para entrenarlo se usó principalmente **YODAS v3**, una enorme colección pública de audio multilingüe con licencia abierta.

## Qué muestra la comparativa oficial de errores

En la portada del repositorio aparece una gráfica que compara el **tamaño de descarga** (eje horizontal, de `30 MiB` a `30 GiB`) frente a **cuántos errores comete cada modelo en comparación con tinyasr** (eje vertical: cuanto más arriba, menos errores).

![Comparativa de error y tamaño de descarga entre tinyasr, modelos locales, abiertos grandes y APIs en la nube](./benchmark-tinyasr.webp)

*Gráfico del README oficial de [dkaraush/tinyasr en GitHub](https://github.com/dkaraush/tinyasr). También puede explorarse por idioma en la [página de benchmarks de tinyasr](https://dkaraush.github.io/tinyasr/benchmark.html).*

De un vistazo, tres comparaciones llaman la atención:

- **Frente a otros modelos locales:** iguala en precisión a **Apple Speech** (24 idiomas) pesando bastante menos y cubriendo 75 idiomas. Además, comete menos errores que **Google ML Kit**, **Moonshine** y **Apple Dictation**, y supera por mucho a las versiones pequeñas de **Whisper** (Tiny tiene cerca de 8× más errores y Small cerca de 4×).
- **Frente a modelos abiertos grandes:** con solo ~34 MB por paquete, se ubica al mismo nivel que **Qwen3-ASR 1.7B** y **omniASR 7B** (que ronda los 30 GB), y por delante de **Whisper Large v3** y **Whisper Turbo**. Solo algunos modelos mucho más pesados como **GigaAM v2**, **Cohere 2**, **Cohere 2 Nano**, **Parakeet v3** o **SenseVoice** logran menos errores.
- **Frente a servicios en la nube:** opciones remotas como **MAI Transcribe 2.5**, **Google Chirp 3** y **Voxtral Small 3** siguen siendo más precisas, pero requieren internet y envían tu voz a servidores externos.

## Qué funciones incluye y qué tan rápido va

tinyasr no se limita a transcribir palabras sueltas; trae varias piezas listas para crear una experiencia completa de dictado, subtítulos o notas de voz:

| Pieza | Tamaño aprox. | Para qué sirve |
| --- | --- | --- |
| **Motor de voz (`tinyasr`)** | 30 a 38 MB | Escribe en tiempo real mientras hablas y hace una segunda pasada más precisa al terminar el audio |
| **Detector de silencios (`Silero VAD`)** | Integrado | Ignora pausas, música y ruido de fondo para no gastar batería ni transcribir aire |
| **Detector de idioma (`tinylid`)** | ~4 MB | Identifica automáticamente cuál de 78 idiomas se está hablando |
| **Formato de texto (`tinypar`)** | ~700 KB | Añade puntuación, mayúsculas, tiempos por palabra y separa textos largos en párrafos |

En las pruebas publicadas por el equipo, corre decenas de veces más rápido que la duración real del audio: cerca de **120× tiempo real** en una Mac con chip **Apple M5 Pro** y alrededor de **39× tiempo real** en un **Samsung Galaxy Z Fold7**. Si quieres probarlo sin instalar nada, está disponible la [demo web de tinyasr en el navegador](https://dkaraush.github.io/tinyasr/web/).

## Cambio de licencia a Apache 2.0

Cuando Telegram presentó tinyasr a mediados de diciembre de 2026, lo publicó bajo licencia **GPL-3.0**. Ese formato permitía usarlo comercialmente, pero obligaba a compartir el código fuente de cualquier aplicación que lo integrara, algo incómodo para apps cerradas o tiendas móviles.

Tras escuchar las críticas de la comunidad, Telegram cambió tanto el código como los modelos a **Apache 2.0**. En la práctica, ahora cualquier persona o empresa puede integrarlo incluso en productos comerciales cerrados, siempre que conserve los avisos de licencia.

## Para desarrolladores: cómo probarlo en español

Si quieres compilar la librería en tu equipo, solo necesitas tener instalado Rust:

```bash
git clone https://github.com/dkaraush/tinyasr.git
cd tinyasr
cargo build --release --features c-api
```

El **español** viene incluido en un paquete compartido con inglés, italiano y portugués (`models/en-es-it-pt.tzf.gz`, de unos 32 MB). Puedes bajarlo junto con el detector de silencios desde Hugging Face:

```bash
hf download TelegramMessenger/TinyASR models/en-es-it-pt.tzf.gz models/silero_vad.onnx.gz --local-dir .
```

Al iniciar la transcripción debes indicar que el idioma es **`es`** (o pasar primero el audio por `tinylid` si necesitas que lo detecte solo).

## Límites a tener en cuenta

Aunque tinyasr impresiona por lo que logra en tan poco espacio, conviene tener claros tres límites:

- **No adivina el idioma por defecto:** al dividir todo en paquetes pequeños, tienes que decirle qué idioma escuchará o activar `tinylid` como paso previo.
- **La nube sigue ganando en casos difíciles:** en audios con mucho ruido o vocabulario muy especializado, las APIs en la nube y los modelos gigantes aún cometen menos errores.
- **Menos idiomas que los modelos masivos:** sus 75 idiomas y variantes cubren la mayoría del uso diario (incluido español), pero están lejos de los más de 1,600 de `omniASR`.

Aun así, que un archivo de 34 MB iguale a modelos abiertos de varios gigabytes y funcione sin conexión en un celular o navegador convierte a tinyasr en uno de los avances más útiles de IA local en 2026.
