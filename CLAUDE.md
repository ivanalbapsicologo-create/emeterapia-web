# CLAUDE.md — EME Psicología (emeterapia.es)

> Contexto que Claude Code lee al empezar cada sesión en este repo.

Memoria persistente del proyecto. Cualquier sesión futura de Claude Code en este repo debe leer y respetar este documento antes de tocar código. Aquí viven las reglas duraderas; el estado fechado del proyecto vive en `docs/STATUS.md`.

## Estado

Lee `docs/STATUS.md` al empezar cualquier sesión: es la memoria viva entre sesiones (fase actual, hecho reciente, pendientes y bloqueos). Actualízalo al terminar con lo hecho y lo siguiente. Este documento no lleva estado fechado.

## 1. Qué es esto

Rediseño desde cero de la web pública de **EME Psicología** (Espacio Macarena Espigares), clínica de psicología en Bormujos (Aljarafe, Sevilla) con servicio presencial y online a toda España.

- **Dominio de producción definitiva: `emeterapia.es`** (el mismo de la web actual). Razón: conservar edad de dominio, autoridad SEO, backlinks históricos, posiciones acumuladas y CTR de marca. Cambiar de dominio costaba más SEO del que ganaba.
- **Staging temporal: `psicologiaaljarafe.es`** con `PUBLIC_INDEXABLE=false`. Es donde se enseña el piloto al equipo durante la revisión, sin que Google lo indexe. Tras el lanzamiento, este dominio queda como secundario apuntando con 301 a `emeterapia.es` (refuerza SEO local sin perder lo invertido).
- Lanzamiento = cutover de `emeterapia.es` del WordPress al piloto + redirects 301 página-a-página + flip `PUBLIC_INDEXABLE=true`.
- Mantenedor único: Iván (perfil técnico).
- Tráfico esperado: **70-80% móvil**. Mobile-first es obligatorio, no "también responsive".

## 2. Prioridades de negocio (en orden estricto)

1. **Captación**: más primeras citas / leads. Cada decisión técnica se subordina a esto.
2. **Rendimiento y SEO local** (Bormujos, Aljarafe, Sevilla, online España).
3. **Imagen de marca y diseño**.
4. **Plataforma técnica mantenible**.

Si un trade-off pone en riesgo (1), se descarta aunque mejore (4).

## 3. Stack definitivo

No añadir dependencias fuera de esta lista sin pedirlo.

- **Astro 5** — `output: 'static'` puro. Build 100% estático, sin adapter. Islas React solo donde haya interactividad real (Sanity Studio embebido).
- **TypeScript estricto** (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`). `any` prohibido salvo justificación en comentario.
- **Tailwind CSS 4** vía `@tailwindcss/vite`. Tokens en `src/styles/tokens.css` con `@theme` (CSS-first, sin `tailwind.config.ts`).
- **Sanity v3** como CMS headless. Studio embebido en `/studio`. Schemas en TypeScript. SPA fallback resuelto con `public/.htaccess` (Apache).
- **Cal.com** (cloud) embebido para reserva de citas.
- **Raiola Networks** — hosting cPanel/Apache. Despliegue por SFTP de `dist/`. **Sin Vercel, sin serverless** en hosting principal.
- **Cloudflare Workers** — donde irán los endpoints servidor de Fase 6 (módulos AI con Anthropic + form de contacto). El sitio les llama por CORS.
- **Plausible** — analítica respetuosa con la privacidad. **No GA4** (clínica de salud).
- **Anthropic SDK** (`@anthropic-ai/sdk`) — modelo `claude-sonnet-4-6` salvo indicación contraria. Solo se usa en Cloudflare Workers, nunca en cliente.
- **Playwright** — E2E + screenshots responsive en CI.
- **GitHub Actions** — CI/CD (lint, typecheck, test, build, lighthouse) + deploy SFTP a Raiola.
- **pnpm** + **Node 22 LTS** (pineado en `.nvmrc` y `package.json#engines`).

## 4. Reglas no negociables

### 4.1 Mobile-first y responsive

- Todo componente se diseña primero a 375px y se escala hacia arriba.
- Breakpoints Tailwind estándar: `sm 640 / md 768 / lg 1024 / xl 1280`. No inventar.
- Tipografía fluida con `clamp()` para escalar sin saltos.
- Touch targets mínimo **44x44px**.
- Nada depende exclusivamente de `:hover` (en móvil no existe).
- Menú hamburguesa accesible con teclado y `aria-expanded`.
- Imágenes siempre con `<Image />` de Astro: AVIF/WebP, dimensiones explícitas, `loading="lazy"` salvo el LCP.
- Sticky CTA inferior solo visible en móvil con "Pedir cita" + botón llamar (`tel:`).
- Formularios siempre en una sola columna en móvil.

### 4.2 SEO técnico

- Un solo `<h1>` por página.
- `<title>` 50-60 caracteres, `<meta description>` 140-160.
- Canonical en cada página.
- Open Graph + Twitter cards: imagen estática por plantilla pre-generada en build (sin runtime serverless). Si en algún momento se necesita OG por página, se hace con `satori` puro en build.
- JSON-LD obligatorio:
  - Home y landings locales: `LocalBusiness` + `Psychologist` (NAP consistente).
  - Servicios: `MedicalBusiness` + `FAQPage` cuando haya FAQ.
  - Blog: `Article` con autor real del equipo.
  - Equipo: `Person` por terapeuta.
- Sitemap dinámico desde Sanity (`@astrojs/sitemap`).
- `robots.txt` permitiendo todo excepto `/api/` y `/_*`.
- Slugs limpios. 301 desde el WP viejo (lista la aporta Iván aparte).
- `alt` descriptivo en toda imagen no decorativa. Decorativas con `alt=""`.

### 4.3 Accesibilidad (WCAG 2.1 AA)

- Contraste ≥ 4.5:1 en texto, 3:1 en UI.
- Foco visible siempre. Sin `outline: none` sin reemplazo.
- `prefers-reduced-motion` respetado en toda animación.
- Landmarks correctos: `header`, `nav`, `main`, `footer`, `aside`.
- ARIA solo cuando HTML semántico no basta.

### 4.4 Rendimiento

- **Lighthouse mobile ≥ 95** en Performance, Accessibility, Best Practices, SEO. Si baja, **bloquea el merge**.
- Core Web Vitals en verde: LCP < 2.5s, INP < 200ms, CLS < 0.1.
- Sin librerías JS pesadas en home. React solo en islas.
- Fuentes self-hosted con `font-display: swap` y preload solo del peso crítico.
- CSS crítico inlineado por Astro automáticamente, no añadir herramientas extra.

### 4.5 Calidad de código

- TypeScript estricto, `any` prohibido salvo justificación.
- ESLint + Prettier con hooks pre-commit (Husky + lint-staged).
- Componentes pequeños, una responsabilidad. Si un `.astro` pasa de **200 líneas**, partirlo.
- **Nombres en inglés en código, contenido en español.**
- Comentarios solo donde el "por qué" no sea obvio.
- **Conventional Commits** (`feat:`, `fix:`, `chore:`, etc.).

### 4.6 Testing

- Cada componente UI con test visual Playwright en **3 viewports: 375 / 768 / 1280**.
- E2E para flujos críticos: pedir cita, completar Test PAS, enviar formulario.
- CI bloquea merge si:
  - Tests fallan.
  - Lighthouse mobile < 95.
  - Hay errores de TypeScript o lint.
  - Algún componente rompe en 375px.

## 5. Identidad y tono

- **Nombre**: EME Psicología (también "EME Terapia" coloquialmente).
- **Ubicación física**: Edificio Domocenter, Av. República Argentina, Bormujos (Sevilla). 41930.
- **Servicio online** disponible para toda España.
- **Voz editorial**: cercana, profesional, no infantilizante, no sensacionalista.
  - ❌ "Sana tus heridas internas con nosotros".
  - ✅ "Trabajamos a tu ritmo, con un enfoque que se ajusta a lo que necesitas".
- **Servicios principales**: terapia individual, pareja, familiar, infantojuvenil, EMDR, peritaje psicológico forense, programas para colectivos, supervisión y mentorización a profesionales.
- **Universidades colaboradoras**: VIU, Universidad de Huelva, Universidad de Cádiz, UNIR, Universidad Europea.

## 6. Variables de entorno

Definidas en `.env.example`. **Nunca hardcodear secretos.** Si falta una env, fallar con mensaje claro al arrancar.

## 7. Cómo trabajamos

- Iremos por fases (el progreso por fase se registra en `docs/STATUS.md`, no aquí):
  1. Sistema de diseño y componentes UI base.
  2. Schemas de Sanity.
  3. Plantillas de página.
  4. Migración de contenido del WP viejo.
  5. Módulos AI (pre-evaluador, Test PAS, Quiz pareja).
  6. Lanzamiento.
- Antes de cada fase grande: plan corto + esperar OK de Iván.
- Si una decisión de diseño está abierta: preguntar, no asumir.
- Si una regla de este documento parece subóptima en un caso concreto: decirlo y proponer alternativa **antes** de saltársela.

## 8. Estructura de carpetas

```
.
├── CLAUDE.md
├── README.md
├── astro.config.mjs
├── tsconfig.json
├── package.json
├── .env.example
├── .github/workflows/         # ci.yml, lighthouse.yml
├── public/                    # favicon.svg, robots.txt
├── sanity/
│   ├── sanity.config.ts
│   ├── schemas/               # service, therapist, post, landing, faq, settings
│   └── lib/client.ts
├── src/
│   ├── layouts/
│   ├── components/
│   │   ├── ui/                # botones, inputs, cards (sistema de diseño)
│   │   ├── sections/          # hero, services-grid, testimonials, faq, cta
│   │   ├── nav/               # header, footer, mobile-menu, sticky-cta
│   │   └── ai/                # pre-evaluador, test-pas, quiz-pareja (islas React)
│   ├── pages/
│   │   ├── servicios/[slug].astro
│   │   ├── equipo/[slug].astro
│   │   ├── blog/[slug].astro
│   │   ├── psicologo-bormujos.astro
│   │   ├── psicologo-aljarafe.astro
│   │   ├── terapia-online-sevilla.astro
│   │   ├── peritaje-psicologico-sevilla.astro
│   │   ├── agenda-tu-cita.astro
│   │   ├── api/               # pre-evaluador.ts, test-pas.ts, quiz-pareja.ts (prerender=false)
│   │   └── 404.astro
│   ├── lib/                   # seo.ts, anthropic.ts, analytics.ts
│   ├── styles/tokens.css      # Tailwind 4 @theme
│   └── content/config.ts
└── tests/
    ├── e2e/
    └── visual/
```
