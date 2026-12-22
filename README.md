# TendenciasIA (`tendenciasia.dev`)

Publicación personal en español dedicada a noticias, modelos, herramientas y análisis técnico sobre inteligencia artificial, construida como sitio estático con Astro 5 y desplegada a \$0/mes en **Cloudflare Workers with Static Assets**.

## Prerrequisitos

- **Node.js `22.14.0`** (versión fijada en `.nvmrc`, idéntica a `NODE_VERSION` en Cloudflare Workers Builds).
- `npm` incluido con Node 22.

Instalación de dependencias reproducible:

```bash
npm ci
```

## Scripts disponibles

| Comando | Propósito |
| --- | --- |
| `npm run dev` | Servidor local de vista previa (muestra artículos con `draft: true`). |
| `npm run check` | Verificación estricta de TypeScript y esquemas Zod (`astro check`). |
| `npm test` | Suite de pruebas unitarias con Vitest (`articles`, `vega`, `og`, `audit`). |
| `npm run build` | Compilación estática completa hacia `./dist`. |
| `npm run verify` | Puerta bloqueante completa: limpia `dist/`, ejecuta `check`, `test`, `build` y `node scripts/audit-dist.mjs`. |
| `npm run indexnow` | Notifica URLs publicadas a Bing / ChatGPT Search vía IndexNow (admite `--dry-run` o URLs específicas). |
| `npx wrangler dev` | Sirve `./dist` localmente aplicando `wrangler.jsonc`, `public/_headers` y `public/_redirects`. |

## Flujo editorial local

1. **Crear borrador:** redacta manualmente o invoca la skill local `.gemini/skills/tendenciasia-redactor/SKILL.md` para generar `src/content/articulos/YYYY-MM-DD-<slug-ascii>/index.md` con `draft: true`.
2. **Añadir imágenes locales:** coloca la portada (por ejemplo `hero.webp`, máximo `1.5 MB` en Git, objetivo `<= 500 KB`) y cualquier otra imagen referenciada dentro de la misma carpeta del artículo.
3. **Gráficos opcionales:** si deseas un gráfico de datos, incluye un bloque cercado ```` ```vega-lite ```` con datos locales (`data.values`), `alt` en español y `caption` opcional. Se compila a SVG estático en build con `0 KB` de JS en cliente.
4. **Revisar en local:** ejecuta `npm run dev` y revisa el borrador en el navegador (incluyendo vista móvil de `375 px` y modo oscuro).
5. **Publicar:** cambia `draft: true` a `draft: false`, valida todo localmente y sube a `main`:

```bash
npm run verify
git add src/content/articulos/YYYY-MM-DD-<slug-ascii>/
git commit -m "Publicar artículo: <titulo>"
git push origin main
# Una vez desplegado en producción, notifica a Bing / ChatGPT Search:
npm run indexnow -- /articulos/<slug-ascii>/
```

## Configuración en Cloudflare Workers with Static Assets

### 1. Cloudflare Workers Builds (conectado a GitHub)

- **Build command:** `npm run verify`
- **Deploy command:** `npx wrangler deploy` (o despliegue automático de activos estáticos desde `wrangler.jsonc`, que apunta a `./dist` sin campo `main` -> `0` invocaciones de Worker)
- **Variables de entorno en build:**
  - `NODE_VERSION=22.14.0`
  - `PUBLIC_UMAMI_WEBSITE_ID` (opcional, ID público del sitio en Umami Cloud Free)
  - `PUBLIC_UMAMI_SCRIPT_URL=https://cloud.umami.is/script.js` (opcional)
  - `PUBLIC_X_URL` (opcional, perfil público de X del autor)
  - `PUBLIC_TIKTOK_URL` (opcional, perfil público de TikTok del autor)
- **Alertas de build:** activa notificaciones por correo en Cloudflare Workers Builds ante cualquier fallo de compilación o auditoría.

### 2. Dominio canónico y redirección `www` -> apex (`301`)

1. Vincula el dominio personalizado `tendenciasia.dev` al proyecto de Workers Static Assets (`workers_dev: false` en `wrangler.jsonc`).
2. En **Cloudflare DNS**, crea un registro `AAAA` proxied (nube naranja) para `www` apuntando a `100::`.
3. En **Cloudflare Rules -> Redirect Rules**, crea una redirección permanente `301`:
   - **When incoming requests match:** Hostname equals `www.tendenciasia.dev`
   - **Target URL (Dynamic):** `concat("https://tendenciasia.dev", http.request.uri.path)` (con *Preserve query string* habilitado) -> equivalente a `www.tendenciasia.dev/*` -> `https://tendenciasia.dev/$1`.

### 3. Redirecciones cortas y cabeceras HTTP

- `public/_redirects`: mantiene redirecciones manuales `301` en la parte superior y las 3 reglas paramétricas `302` debajo (`/tt`, `/tt/:slug`, `/x/:slug`). Para publicaciones en X donde el largo de la URL no importe, comparte directamente `https://tendenciasia.dev/articulos/<slug>/?utm_source=x&utm_medium=social`.
- `public/_headers`: aplica HSTS, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, CSP estricta (`script-src 'self' https://static.cloudflareinsights.com https://cloud.umami.is`), `X-Robots-Tag: noindex` en vistas previas `*.workers.dev`, caché `immutable` en `/_astro/*` y TTL revalidable en `/og/*`.

## Analítica gratuita sin cookies y monitoreo

- **Cloudflare Web Analytics:** activar desde el panel de Cloudflare para registrar tráfico agregado y Core Web Vitals sin cookies ni tope mensual.
- **Umami Cloud Free:** configurar `PUBLIC_UMAMI_WEBSITE_ID` en las variables de entorno de producción para medir atribución `utm_source` y `utm_medium` sin cookies (el script no se inyecta en `npm run dev`).
- **Monitor HTTP externo gratuito:** configurar UptimeRobot o Better Stack monitoreando HTTP `200` cada 5 minutos en `https://tendenciasia.dev/` y `https://tendenciasia.dev/rss.xml`.

## Rollback

- **Sin recompilación (inmediato):** ejecuta `npx wrangler rollback` o restaura la versión anterior desde **Cloudflare Dashboard -> Workers & Pages -> Deployments / Versions**.
- **Mediante Git:** revierte el commit en `main` (`git revert <sha> && git push origin main`) para disparar una nueva compilación verificada.
