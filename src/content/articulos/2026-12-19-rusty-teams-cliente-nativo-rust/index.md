---
title: "Rusty Teams: cliente nativo de Microsoft Teams en Rust con servidor MCP para agentes"
description: "Analizamos danieldaeschle/rusty-teams: cliente open source de Teams escrito en Rust y GPUI, con caché SQLite e integración MCP para Claude Code y Cursor."
pubDate: 2026-12-19T00:00:00Z
category: herramientas
tags:
  - rust
  - rusty-teams
  - mcp
  - herramientas
  - open-source
heroImage: ./hero.webp
heroImageAlt: "Banner de Rusty Teams sobre fondo oscuro con icono naranja en forma de T y subtítulo A native Teams client. Written in Rust."
heroImageCredit: "danieldaeschle/rusty-teams (GitHub)"
heroImageCreditUrl: "https://github.com/danieldaeschle/rusty-teams"
authorTakeaway: "Rusty Teams resuelve dos dolores reales del trabajo diario: reemplaza el cliente pesado de Teams con una app nativa en Rust y GPUI, y añade un servidor MCP local donde tus agentes de código leen chats y proponen respuestas sin enviarlas por su cuenta."
sources:
  - label: "Repositorio oficial danieldaeschle/rusty-teams en GitHub"
    url: "https://github.com/danieldaeschle/rusty-teams"
  - label: "Sitio oficial de Rusty Teams"
    url: "https://rusty-teams.app/"
  - label: "Documentación de GPUI (framework de interfaz en Rust)"
    url: "https://www.gpui.rs/"
  - label: "Video de recorrido oficial de Rusty Teams en YouTube"
    url: "https://youtu.be/TbThfI_MqEI"
draft: false
---

**Rusty Teams** (`danieldaeschle/rusty-teams`) es un cliente de escritorio nativo, no oficial y de código abierto (licencia **MIT**) para Microsoft Teams escrito en **Rust**. Construido sobre **GPUI** —el framework de interfaz acelerado por GPU creado para el editor Zed—, el proyecto supera ya las **3,300 estrellas en GitHub** y corre en **Windows, Linux y macOS**.

Su propuesta va directa al grano: ofrecer una experiencia rápida con arranque inmediato desde caché local en **SQLite**, búsqueda de texto completo sin conexión y un puente nativo hacia agentes de programación mediante **MCP (Model Context Protocol)**.

## Qué aporta distinto frente al cliente oficial

El repositorio organiza sus capacidades en cinco frentes principales, dejando claro en su documentación qué está maduro y qué sigue en desarrollo:

| Área | Qué incluye | Estado actual |
| --- | --- | --- |
| **Chats y canales** | Carpetas, pines, hilos, menciones, recibos de lectura, búsqueda offline y `Ctrl+K` | Estable |
| **Compositor** | Markdown, respuestas citadas, archivos, Adaptive Cards y envío programado (`Ctrl+Shift+Enter`) | Estable |
| **Agentes (MCP)** | Servidor MCP local apagado por defecto con configuración rápida para Claude Code, Codex CLI, Copilot CLI, VS Code y Cursor | Disponible (opcional) |
| **Calendario y cuentas** | Calendario de Outlook con integración opcional de Google Calendar y cambio entre *tenants* invitados | Estable |
| **Llamadas y reuniones** | Audio/video WebRTC, compartir pantalla, desenfoque de fondo y subtítulos en vivo | **Inestable** |

## Integración local con agentes de IA mediante MCP

Para quienes trabajan todo el día con asistentes en terminal o editor, el punto más interesante de Rusty Teams es su **servidor MCP local** (desactivado por defecto en *Settings > MCP*).

- **Lectura con control de permisos:** el agente solo accede a los chats que tú autorices expresamente.
- **Borradores asistidos, nunca envíos automáticos:** los agentes proponen respuestas o reacciones, pero la decisión de enviar siempre queda en tus manos.
- **Envío directo desde el chat:** la barra de cada mensaje incluye una acción para pasar ese contexto directamente a un agente de código en CLI (como Claude Code, Codex CLI o Copilot CLI).

> Rusty Teams nunca ve tu contraseña de Microsoft ni exige registrar una aplicación en Azure: inicia sesión mediante una página web oculta de `teams.cloud.microsoft` y reutiliza sus tokens MSAL desde Rust.

## Cómo funciona por debajo

La arquitectura separa la interfaz nativa de la sesión de autenticación de Microsoft usando el protocolo DevTools (**CDP**):

1. **En Windows**, la sesión oculta corre dentro de **WebView2** embebido.
2. **En Linux y macOS**, utiliza tu navegador local en modo *headless* con un perfil aislado propio.
3. **El motor en Rust** sincroniza en tiempo real sobre el socket de Teams (`Trouter`), consulta **Microsoft Graph** y el servicio de chat (`ic3`), y guarda el historial localmente en **SQLite** para abrir conversaciones al instante.

Esto permite iniciar sesión directamente con cuentas corporativas sin permisos de administrador en el *tenant*, guardando los tokens de Google Calendar en el llavero del sistema operativo.

## Instalación y advertencias antes de probarlo

En **Linux y macOS**, el proyecto ofrece un instalador directo y paquete de Homebrew (además de instaladores para Windows en la sección de *Releases* de GitHub):

```sh
# Linux y macOS
curl -fsSL https://rusty-teams.app/install.sh | sh

# macOS con Homebrew
brew tap danieldaeschle/rusty-teams https://github.com/danieldaeschle/rusty-teams
brew install --cask danieldaeschle/rusty-teams/rusty-teams
```

Antes de adoptarlo como cliente principal, conviene tener presentes tres avisos que el propio autor destaca en el repositorio:

- **Llamadas aún inestables:** el soporte WebRTC puede sufrir cortes de audio/video o cierres inesperados; para reuniones críticas conviene mantener Teams web a la mano.
- **Cliente no oficial:** al depender de las mismas APIs web que usa Microsoft Teams en navegador, un cambio de Microsoft podría romper funciones temporalmente.
- **macOS y Linux X11:** la app de macOS todavía no está notarizada (requiere autorizar el primer arranque en *Privacidad y seguridad*), y en Linux el soporte oficial se centra en Wayland (X11 se mantiene solo como respaldo *best-effort*).
