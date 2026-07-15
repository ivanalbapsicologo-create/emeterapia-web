# EME Psicología — Web

Web pública de **EME Psicología** (Espacio Macarena Espigares), clínica de psicología en Bormujos (Aljarafe, Sevilla). Rediseño desde cero con enfoque mobile-first, SEO local fuerte y módulo de matching para captación.

> **Producción definitiva**: `emeterapia.es` (el mismo dominio actual — se conserva por la autoridad SEO acumulada). El piloto se sirve durante la revisión interna en `psicologiaaljarafe.es` con `PUBLIC_INDEXABLE=false` para que Google no lo confunda con la web viva. El lanzamiento es un cutover en `emeterapia.es` con redirects 301 desde las URLs viejas.

## Stack

- **[Astro 5](https://astro.build/)** — `output: 'static'`, build 100% estático para hosting cPanel.
- **TypeScript estricto** — `any` prohibido.
- **[Tailwind CSS 4](https://tailwindcss.com/)** — vía `@tailwindcss/vite`, tokens en `src/styles/tokens.css` con `@theme`.
- **[Sanity v3](https://www.sanity.io/)** — CMS headless, Studio embebido en `/studio`.
- **[Cal.com](https://cal.com/)** — reserva embebida.
- **[Raiola Networks](https://raiolanetworks.es/)** — hosting cPanel/Apache (estático puro).
- **[Plausible](https://plausible.io/)** — analítica respetuosa con la privacidad. Sin GA4.
- **[Anthropic SDK](https://docs.anthropic.com/)** — modelo `claude-sonnet-4-6` (módulos AI Fase 6, vivirán en Cloudflare Workers).
- **[Playwright](https://playwright.dev/)** — E2E + visual en 3 viewports.
- **GitHub Actions** — CI/CD.

## Requisitos

- **Node.js 22 LTS** (ver `.nvmrc`).
- **pnpm 9+** (gestor obligatorio, pineado en `packageManager`).

```bash
nvm use
corepack enable
corepack prepare pnpm@latest --activate
```

## Setup local

```bash
git clone <repo-url> emeterapia-web
cd emeterapia-web

pnpm install
cp .env.example .env.local   # rellena tus variables
pnpm dev                     # http://localhost:4321
```

## Scripts

| Script             | Qué hace                                    |
| ------------------ | ------------------------------------------- |
| `pnpm dev`         | Servidor de desarrollo en `localhost:4321`. |
| `pnpm build`       | Build estático a `dist/`.                   |
| `pnpm preview`     | Sirve el build local.                       |
| `pnpm typecheck`   | `astro check` (TS + Astro).                 |
| `pnpm lint`        | ESLint + Prettier en modo check.            |
| `pnpm format`      | Prettier write en todo el repo.             |
| `pnpm test`        | Playwright (E2E + visual).                  |
| `pnpm test:visual` | Solo tests visuales (`@visual`).            |
| `pnpm sanity:dev`  | Sanity Studio standalone (no embebido).     |

## Estructura

Ver `CLAUDE.md` para la estructura completa y reglas del proyecto.

## Despliegue (Raiola, cPanel)

1. `pnpm build` genera `dist/` con todos los HTML/CSS/JS estáticos.
2. Subir el contenido de `dist/` al directorio `public_html/` de Raiola por SFTP.
3. El fichero `public/.htaccess` (que se copia a `dist/.htaccess`) gestiona:
   - Fallback SPA para el Sanity Studio en `/studio/*`.
   - URLs limpias sin `.html`.
   - Cabeceras de seguridad y compresión.

GitHub Actions automatiza esto en `main` (workflow `deploy.yml`). Para el estado del cutover a producción y qué falta antes del lanzamiento, ver `docs/STATUS.md`.

### Sanity Studio

El Studio vive en este repo, accesible en `/studio` del deploy. Para administrar contenido, ve a `https://emeterapia.es/studio` (post-lanzamiento) o `https://psicologiaaljarafe.es/studio` (durante la fase de revisión interna) con cuenta autorizada en el proyecto Sanity.

## CI/CD

Cada push y PR ejecuta:

1. `pnpm install --frozen-lockfile`
2. `pnpm lint`
3. `pnpm typecheck`
4. `pnpm build`
5. `pnpm test`
6. **Lighthouse mobile** — bloquea merge si Performance / Accessibility / Best Practices / SEO < 95.

## Reglas del proyecto

Las reglas duras del proyecto —mobile-first real, SEO técnico, accesibilidad WCAG 2.1 AA, rendimiento (Lighthouse mobile ≥ 95), calidad de código y testing— viven en **`CLAUDE.md`** y son de lectura obligatoria antes de tocar el repo. Este README no las repite para que no diverjan: la fuente única es `CLAUDE.md`.

## Documentación

- Reglas y contexto para Claude Code: **`CLAUDE.md`**.
- Estado actual del proyecto (fase, hecho reciente, pendientes): **`docs/STATUS.md`**.
- Diseño, comparativas SEO y decisiones: **`docs/`**.

## Licencia

Privada / propietaria. Todos los derechos reservados a EME Psicología.
