---
title: "Antigravity Mobile llega a Android y iOS"
description: "Google lanza Antigravity Mobile en Android y iOS: dirige agentes en la nube o tu PC por WebRTC, revisa diffs y vistas previas."
pubDate: 2026-12-21T14:05:00-06:00
category: herramientas
tags:
  - antigravity
  - google
  - android
  - ios
  - agentes
heroImage: ./hero.webp
heroImageAlt: "Dos teléfonos con Antigravity Mobile en modo oscuro mostrando la vista previa de un panel y un diff de código"
heroImageCredit: "Blog oficial de Google Antigravity"
heroImageCreditUrl: "https://antigravity.google/blog/antigravity-mobile/"
authorTakeaway: "Llevar el flujo de agentes al teléfono tiene sentido solo si puedes revisar cambios reales y destrabar permisos sin abrir la laptop. El punto más fuerte de Antigravity Mobile es combinar agentes en la nube con emparejamiento WebRTC local, aunque los usuarios de Google Workspace en iOS todavía tendrán que esperar."
sources:
  - label: "Antigravity Mobile — Blog oficial de Google Antigravity"
    url: "https://antigravity.google/blog/antigravity-mobile/"
  - label: "Google Antigravity en Google Play"
    url: "https://play.google.com/store/apps/details?id=com.google.android.apps.antigravity"
  - label: "Documentación oficial de planes y cuotas — Google Antigravity"
    url: "https://antigravity.google/docs/plans"
draft: false
---

Google publicó oficialmente **Antigravity Mobile**, la aplicación nativa para **Android** y **iOS/iPadOS** de su plataforma de desarrollo basada en agentes. Anunciada en el [blog oficial de Google Antigravity](https://antigravity.google/blog/antigravity-mobile/), la app traslada la gestión diaria de sesiones de programación al teléfono para supervisar tareas en curso, inspeccionar cambios de código y autorizar comandos sin depender de tener la computadora frente a ti.

Hasta ahora la experiencia de Antigravity se concentraba en escritorio, terminal y extensiones de editor (donde hace poco también sumó [temas personalizados en Antigravity](/articulos/temas-personalizados-antigravity/)). Con el lanzamiento móvil, Google convierte el celular en un centro de control sincronizado con el resto de sus superficies.

## Dos modos de trabajo: nube o tu propio equipo

La arquitectura de Antigravity Mobile cubre dos escenarios distintos según dónde vivan tus repositorios y tus herramientas de compilación:

```flow
{
  "label": "Modos de ejecución en Antigravity Mobile",
  "steps": [
    {
      "number": "01",
      "kicker": "Sin laptop encendida",
      "title": "Remote Agents en la nube",
      "summary": "Lanza y sigue sesiones aisladas en entornos gestionados por Google aunque tu computadora esté apagada.",
      "meta": "Nube gestionada"
    },
    {
      "number": "02",
      "kicker": "Tu entorno local",
      "title": "Remote Control por WebRTC",
      "summary": "Empareja tu equipo (macOS, Windows, Linux o CLI) escaneando un QR cifrado y protegido con biometría.",
      "meta": "QR · WebRTC local",
      "highlight": true
    }
  ]
}
```

## Qué puedes hacer realmente desde el teléfono

En lugar de reducirse a un simple chat de texto, la interfaz nativa de Antigravity Mobile está pensada para destrabar el trabajo real de un repositorio en pocos toques:

- **Panel unificado por estado:** agrupa hilos activos, fijados, terminados o en espera de tu respuesta, con filtros rápidos para atender primero lo que bloquea una ejecución.
- **Vistas previas en vivo y revisión de diffs:** permite alternar entre la pestaña *Preview* (incluyendo transmisión de subagentes de navegador y vistas en `localhost`) y la revisión de cambios con resaltado de sintaxis archivo por archivo.
- **Aprobaciones y guía a mitad de tarea:** puedes autorizar o rechazar comandos de terminal, responder preguntas de un agente, dictar instrucciones por voz y corregir el rumbo sin reiniciar la sesión.
- **Notificaciones enfocadas y diseño adaptativo:** envía alertas cuando una tarea termina o requiere tu intervención (con respuestas rápidas desde la pantalla de bloqueo y soporte de burbujas en Android). En pantallas grandes, aprovecha diseños de doble panel con Material 3 en plegables Android y vistas divididas SwiftUI en iPad.
- **Continuidad entre superficies y plugins:** las conversaciones, los modelos elegidos, las ramas de GitHub y los plugins conectados (como Google Workspace) permanecen sincronizados entre móvil, escritorio, CLI y web.

## Requisitos, cuentas y compatibilidad

Aunque la app ya puede descargarse en [Google Play](https://play.google.com/store/apps/details?id=com.google.android.apps.antigravity) y en la **App Store**, los requisitos del sistema y la compatibilidad por tipo de cuenta varían según la plataforma:

| Plataforma o cuenta | Requisito mínimo | Disponibilidad actual |
| --- | --- | --- |
| **Android y Googlebook** | Android 14 o superior | Disponible en Google Play (teléfonos, plegables y Googlebook) |
| **iOS y iPadOS** | iOS 26 / iPadOS 26 o superior | Disponible en App Store (iPhone, iPhone Duo y iPad) |
| **Cuentas personales de Google** | Cuenta estándar | Soportadas en Android y iOS/iPadOS |
| **Google Workspace** | Cuenta habilitada por administrador | Soportada en Android; soporte en iOS próximamente |
| **Gemini Enterprise** | Plan empresarial | Aún no soportado en la app móvil |

## Costo y planes compatibles

La descarga de **Antigravity Mobile** es gratuita y hereda automáticamente la cuota y los modelos de tu cuenta vigente, según la [documentación oficial de planes de Google Antigravity](https://antigravity.google/docs/plans): el plan gratuito incluye cuota semanal con modelos base (como Gemini Hydrogen), mientras que **Google AI Pro** ($19.99 USD al mes) y **Google AI Ultra** amplían límites y desbloquean modelos de frontera y créditos adicionales.
