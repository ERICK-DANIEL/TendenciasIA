---
title: "DeClaude: el boicot y éxodo masivo de Claude"
description: "Qué es #DeClaude: el boicot a Anthropic por limitar investigación de IA, las críticas del sector y cómo migran su memoria."
pubDate: 2026-12-20T18:30:00-06:00
category: noticias
tags:
  - declaude
  - anthropic
  - claude
  - migracion
  - codigo-abierto
heroImage: ./hero.webp
heroImageAlt: 'Póster estilo risografía con ANTHROP\C tachado a brocha roja, firma de protesta, salpicaduras y recorte DeClaude'
heroImageCredit: "Ilustración editorial para TendenciasIA inspirada en concepto del autor"
authorTakeaway: "DeClaude refleja un quiebre de confianza real: cuando un laboratorio frena la investigación pública pero exenta sus modelos internos, los desarrolladores buscan portabilidad. Más allá del ruido en X, el fenómeno deja una lección práctica: nunca conviene dejar tu memoria, reglas y flujos atrapados en un solo proveedor de IA."
sources:
  - label: "Expanding our safeguards on AI research — Blog oficial de Anthropic"
    url: "https://www.anthropic.com/news/expanding-our-safeguards-ai-research"
  - label: "Repositorio all-uncensored-ai — 51bodila (@0xCodila) en GitHub"
    url: "https://github.com/51bodila/all-uncensored-ai"
  - label: "Repositorio oficial de la licencia MIT + NO CLAUDE (MITNC-1.0) — the-shop/mitnc en GitHub"
    url: "https://github.com/the-shop/mitnc"
draft: false
---

Durante el fin de semana del **18 al 20 de diciembre de 2026**, la etiqueta **#DeClaude** escaló de una queja puntual en X a una campaña coordinada de cancelaciones, licencias de protesta y herramientas para sacar tu memoria y tus flujos fuera de **Claude**. Lo que comenzó tras un anuncio técnico de **Anthropic** terminó reuniendo a investigadores, directivos de empresas competidoras y desarrolladores independientes bajo una misma idea: no depender de un proveedor que impone reglas asimétricas a sus usuarios.

## 48 horas que rompieron la confianza

La velocidad del fenómeno se entiende mejor al repasar cómo encadenó tres respuestas consecutivas en menos de dos días:

### 18 de diciembre: el bloqueo al preentrenamiento

**Sam McCandlish**, cofundador y *Responsible Scaling Officer* de Anthropic, publicó [Expanding our safeguards on AI research](https://www.anthropic.com/news/expanding-our-safeguards-ai-research). En el anuncio (reconociendo de antemano que sería impopular y afectaría investigación legítima) informó que los futuros modelos Claude Opus bloquearán por defecto ayuda en investigación de preentrenamiento de modelos de lenguaje (LLM), y que desde Claude Fable 5.2 la empresa desaceleró el avance de sus modelos públicos en I+D de LLM frente a Opus 5.5.

### 19 de diciembre: licencias de protesta y guías de salida

En menos de 24 horas el malestar pasó del discurso al código. El colectivo **The Shop** publicó [MITNC: la licencia MIT que bloquea a Claude](/articulos/mitnc-licencia-mit-no-claude/) en el [repositorio oficial the-shop/mitnc](https://github.com/the-shop/mitnc) para excluir explícitamente a Anthropic de proyectos permisivos. Al mismo tiempo comenzaron a viralizarse páginas y *prompts* comunitarios bajo el nombre **DeClaude** (como el flujo de tres etapas compartido por `@0xCodila`) pensados para exportar memoria, probar modelos locales y cerrar cuentas sin perder meses de contexto.

### 20 de diciembre: respaldo de referentes de la industria

La polémica cruzó el círculo de desarrolladores independientes cuando figuras de alto perfil se sumaron a las críticas:

- **Yann LeCun**, científico jefe de IA y Premio Turing, resumió la consigna en X con una frase que aceleró el boicot: *"Time to declaude"*.
- **Clem Delangue**, CEO de Hugging Face, advirtió que concentrar poder tecnológico en menos laboratorios hace al mundo menos seguro, mientras **Thomas Wolf** (cofundador y director científico) cuestionó la brecha frente a la ciencia abierta.
- **Nvidia** publicó desde su cuenta oficial de IA *"Trying to restrict research confuses us"*, citando la postura de Jensen Huang a favor de la investigación abierta.
- **Tim Sweeney**, CEO de Epic Games, vinculó el episodio con sus críticas previas a los falsos positivos de los filtros antidestilación y a la degradación selectiva de modelos para terceros.

## Qué bloquea Anthropic y qué deja abierto

Anthropic argumentó que los avances algorítmicos ("multiplicadores de cómputo") se propagan mucho más rápido que los chips y pueden acelerar riesgos difíciles de controlar. El punto que detonó la indignación no fue solo el alcance técnico del filtro, sino el contraste entre lo que aplica afuera y adentro del laboratorio:

| Bloqueado en futuros Opus públicos | Permitido o exento |
| --- | --- |
| Datos y preparación de preentrenamiento de LLM | Programación general y desarrollo de software |
| *Tokenizers*, arquitecturas y optimizadores de LLM | Machine learning no LLM (fraude, finanzas, recomendaciones) |
| Leyes de escalado para modelos de cualquier tamaño | Aprendizaje por refuerzo (RL), al menos por ahora |
| Avance libre en I+D de LLM (con desvío a modelos previos) | **Modelos internos de investigación de Anthropic** |

## Anatomía de la migración DeClaude

Frente a otros boicots pasajeros en redes, **#DeClaude** destacó por atacar el principal freno para cambiar de asistente: el **bloqueo de contexto** (*vendor lock-in*). Después de meses de uso, una cuenta acumula memoria persistente, instrucciones de estilo, proyectos, integraciones MCP y archivos locales de Claude Code.

```flow
{
  "label": "Las tres etapas de la migración DeClaude",
  "steps": [
    {
      "number": "01",
      "kicker": "Extraer",
      "title": "Rescata tu contexto",
      "summary": "Condensa memoria, reglas y proyectos en un archivo portable sin claves ni tokens.",
      "meta": "MY_AI_CONTEXT.md"
    },
    {
      "number": "02",
      "kicker": "Migrar",
      "title": "Elige nuevo motor",
      "summary": "Mueve el archivo a ChatGPT, Gemini o Grok, o corre un modelo abierto local.",
      "meta": "Nube · Ollama",
      "highlight": true
    },
    {
      "number": "03",
      "kicker": "Limpiar",
      "title": "Cierra tu huella",
      "summary": "Descarga el respaldo oficial, borra memoria, revoca MCP/OAuth y revisa archivos locales.",
      "meta": "Export · ~/.claude"
    }
  ]
}
```

El corazón de la primera etapa consiste en pedirle al propio asistente que condense todo lo útil en un archivo portable en texto plano (habitualmente llamado `MY_AI_CONTEXT.md`) antes de cerrar nada. Una estructura típica de ese respaldo separa el contexto en bloques reutilizables:

```markdown
0. START                  # Instrucciones de arranque para el nuevo asistente
1. HOW TO WORK WITH ME    # Idioma, tono, formato, reglas fijas y correcciones
2. WHO I AM               # Rol, audiencia, zona horaria y fortalezas
3. ACTIVE PROJECTS        # Metas, estado actual, bloqueos y siguiente paso
5. DECISIONS MADE         # Qué se decidió, por qué y qué se descartó
6. TOOLS, STACK & ROUTINES # Software, modelos y prompts recurrentes
8. COVERAGE AND GAPS      # Qué no entró al archivo y hechos a validar a mano
```

Para la segunda etapa, quienes no quieren trasladar su historial a otro servicio en la nube (como ChatGPT, Gemini o Grok) exploran opciones locales. En ese punto el flujo comunitario enlaza proyectos como [all-uncensored-ai en GitHub](https://github.com/51bodila/all-uncensored-ai), del mismo autor (`51bodila` / `@0xCodila`), una utilidad que inspecciona la RAM y VRAM del equipo para instalar y ajustar modelos abiertos sin filtros mediante Ollama.

## Lo que la exportación oficial no resuelve

Antes de ejecutar una salida definitiva (o simplemente de adoptar un respaldo periódico para mantener portabilidad) conviene tener presentes cuatro límites prácticos que ninguna automatización resuelve por sí sola:

1. **La limpieza real siempre es manual:** ningún *prompt* dentro del chat puede borrar chats, vaciar proyectos, cancelar facturación ni revocar integraciones externas; todos esos pasos requieren confirmación directa en la configuración de la cuenta.
2. **La descarga oficial es un archivo histórico, no una migración:** el botón **Settings > Privacy > Export data** (disponible solo en web y Claude Desktop, no en apps móviles) envía por correo un enlace válido por **24 horas** con un `.zip` en formato JSON. Sirve como copia de resguardo, pero no incluye una importación directa hacia otros asistentes ni suele empaquetar los archivos originales subidos.
3. **Auditoría de privacidad antes de pegar el contexto:** conviene revisar línea por línea cualquier `MY_AI_CONTEXT.md` generado automáticamente para asegurarse de que no arrastre contraseñas, llaves de API, *tokens* o datos sensibles antes de llevarlo a otro proveedor.
4. **Conectores externos y rastro local:** desconectar la cuenta web deja activos permisos en terceros y archivos en disco. Quienes usan Claude Desktop o Claude Code deben revocar accesos OAuth y servidores MCP (GitHub, Google Drive o Slack) y revisar carpetas locales como `~/.claude` y archivos `CLAUDE.md` en sus repositorios.

Aunque el alcance real de las cancelaciones todavía está por verse, el efecto duradero de **#DeClaude** ya es visible en los hábitos de trabajo: cada vez más desarrolladores tratan su memoria, sus reglas y sus *prompts* como documentos propios en Markdown, listos para moverse de un modelo a otro en minutos cuando cambia la política de un laboratorio.
