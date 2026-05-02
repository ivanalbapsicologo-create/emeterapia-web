# EME Psicología — Web

Web pública de [emeterapia.es](https://emeterapia.es), rediseñada desde cero con enfoque mobile-first, SEO local fuerte y módulos AI para captación.

## Stack

- **[Astro 5](https://astro.build/)** — `output: 'static'` + adapter Vercel `hybrid`. Islas React solo donde hay interactividad real.
- **TypeScript estricto** — `any` prohibido.
- **[Tailwind CSS 4](https://tailwindcss.com/)** — vía `@tailwindcss/vite`, tokens en `src/styles/tokens.css` con `@theme`.
- **[Sanity v3](https://www.sanity.io/)** — CMS headless, Studio embebido en `/studio`.
- **[Cal.com](https://cal.com/)** — reserva embebida.
- **[Vercel](https://vercel.com/)** — hosting + Edge Functions + Analytics.
- **[Resend](https://resend.com/)** — emails transaccionales.
- **[Plausible](https://plausible.io/)** — analítica respetuosa con la privacidad. Sin GA4.
- **[Anthropic SDK](https://docs.anthropic.com/)** — modelo `claude-sonnet-4-6`.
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
cp .env.example .env   # rellena tus variables
pnpm dev               # http://localhost:4321
```

## Scripts

| Script             | Qué hace                                    |
| ------------------ | ------------------------------------------- |
| `pnpm dev`         | Servidor de desarrollo en `localhost:4321`. |
| `pnpm build`       | Build de producción a `dist/`.              |
| `pnpm preview`     | Sirve el build local.                       |
| `pnpm typecheck`   | `astro check` (TS + Astro).                 |
| `pnpm lint`        | ESLint + Prettier en modo check.            |
| `pnpm format`      | Prettier write en todo el repo.             |
| `pnpm test`        | Playwright (E2E + visual).                  |
| `pnpm test:visual` | Solo tests visuales (`@visual`).            |

## Estructura

Ver `CLAUDE.md` para la estructura completa y reglas del proyecto.

## Despliegue

### Vercel

1. Conecta el repo en [vercel.com](https://vercel.com/).
2. Framework preset: **Astro** (autodetectado).
3. Configura las variables de entorno (todas las de `.env.example`) en el panel.
4. Push a `main` → producción. Cada PR → preview deploy.

### Sanity Studio

El Studio vive en este repo, accesible en `/studio` del deploy. Para administrar contenido, ve a `https://emeterapia.es/studio` con cuenta autorizada en el proyecto Sanity.

## CI/CD

Cada push y PR ejecuta:

1. `pnpm install --frozen-lockfile`
2. `pnpm lint`
3. `pnpm typecheck`
4. `pnpm build`
5. `pnpm test`
6. **Lighthouse mobile** — bloquea merge si Performance / Accessibility / Best Practices / SEO < 95.

## Reglas del proyecto

Lectura obligatoria: **`CLAUDE.md`**. Resumen rápido:

- Mobile-first real (no "también responsive"): se diseña a 375px primero.
- Touch targets ≥ 44×44 px. Nada solo-hover.
- TypeScript estricto, sin `any`.
- Componentes pequeños (≤ 200 líneas en `.astro`).
- Conventional Commits.
- WCAG 2.1 AA. JSON-LD obligatorio. Lighthouse mobile ≥ 95.

## Licencia

Privada / propietaria. Todos los derechos reservados a EME Psicología.
