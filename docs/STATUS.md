# STATUS — EME Psicología (emeterapia.es)

_Actualizado: 2026-12-03_

## Dónde estamos

Rediseño de la web pública (Astro 5 estático + Sanity v3). El sitio está construido
y funcional; se sirve como **piloto en staging** (`psicologiaaljarafe.es`) con
`PUBLIC_INDEXABLE=false` para que Google no lo confunda con la web viva mientras el
equipo lo revisa. **Aún no se ha hecho el cutover a producción** (`emeterapia.es`).

Progreso por fase (roadmap definido en `CLAUDE.md`):

| Fase  | Contenido                                                                                    | Estado              |
| ----- | -------------------------------------------------------------------------------------------- | ------------------- |
| Setup | Astro 5 static, Tailwind 4 (`@theme`), TS estricto, CI                                       | Hecho               |
| 1     | Sistema de diseño y componentes UI base                                                      | Hecho               |
| 2     | Schemas de Sanity + GROQ tipado + seed                                                       | Hecho               |
| 3     | Plantillas de página (home, servicios, equipo, blog, landings, legales, Studio, Cal.com, OG) | Hecho               |
| 4     | Migración de contenido del WordPress viejo + redirects                                       | Hecho               |
| 5     | Módulos AI                                                                                   | Parcial (ver abajo) |
| 6     | Lanzamiento / cutover                                                                        | Pendiente           |

## Hecho reciente

- **Loli oculta en la web (2026-12-03)**: sigue en el equipo, pero no sale en `/equipo`,
  en su ficha ni en `/encajamos`. Se filtra en `src/lib/sanity.ts`
  (`HIDDEN_THERAPIST_SLUGS`); su ficha se conserva en Sanity. Menores y familia van a
  Macarena (decisión de Iván). Hoy el wizard llega a ella por ser la primera del
  catálogo: `/encajamos` pasa `specialtySlugs: []`. Si se activan las especialidades,
  añadir antes esas dos a Macarena. La ficha de prueba `demo-terapeuta` se oculta igual.
- **CI (2026-12-03)**: `docs/_export` queda fuera de Prettier. Son HTML exportados y su
  formato cortaba la CI en el lint, antes de los tests.
  Runner fijado en `ubuntu-24.04`: Playwright 1.59 no soporta 26.04.
- **Wizard de matching `/encajamos`**: 7 preguntas, **determinista, sin LLM y sin
  diagnóstico** (`src/components/ai/matching-logic.ts`). Enruta al servicio/terapeuta
  y deriva lo laboral a Iván. Es la parte de la Fase 5 que sí está entregada.
- **Contenido real migrado del WP**: equipo (4 terapeutas con bios y fotos),
  servicios, blog y redirects página-a-página (`scripts/migrate-wp*.ts`,
  `scripts/build-redirects.ts`, schema `redirect`).
- **Rendimiento**: home en Lighthouse mobile 100/100/100; CLS bajado de 0.16 → 0.01
  con `@font-face` de métricas ajustadas.
- **Visual/UX**: heroes por servicio (SVG + foto), logomark con animación de pincel,
  scroll progress, grain/mesh, footer enriquecido.
- **Deploy/infra**: `deploy.yml` (SFTP a Raiola), `pages.yml` (piloto en GitHub Pages),
  `wrangler.toml` (assets estáticos en Cloudflare Workers), Cal.com con snippet IIFE oficial.
- **Docs**: tres comparativas SEO/rendimiento en `docs/` y el diseño del wizard
  (`docs/wizard-encajamos.md`).

## Pendiente / próximo

- **Fase 5 (resto)**: módulos AI con LLM previstos en `CLAUDE.md` (pre-evaluador,
  Test PAS, Quiz pareja) — no construidos. Irán en **Cloudflare Workers** con el
  Anthropic SDK (nunca en cliente), junto al form de contacto (Resend). El sitio
  estático los llamará por CORS.
- **Fase 6 (lanzamiento / cutover)**:
  1. Apuntar `emeterapia.es` del WordPress al piloto.
  2. Aplicar **301 página-a-página** desde las URLs viejas del WP.
  3. Flip `PUBLIC_INDEXABLE=true`.
  4. Dejar `psicologiaaljarafe.es` como dominio secundario con 301 → `emeterapia.es`.
- Activar el deploy real a Raiola en `main` (workflow `deploy.yml`).

## Bloqueos

- **Credenciales SFTP de Raiola** pendientes para que `deploy.yml` publique de verdad.
- **Mapa de redirects 301** del WP viejo → URLs nuevas: lo aporta Iván aparte.
- Módulos AI de Fase 6 dependen de tener el endpoint en Cloudflare Workers desplegado.
