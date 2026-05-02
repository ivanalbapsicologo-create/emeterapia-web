# Sistema de diseño — primitivos UI

Componentes base del sitio. Mobile-first, accesibles, sin dependencias externas. Todos los estilos vienen de Tailwind 4 + tokens de `src/styles/tokens.css`.

## Inventario

| Componente  | Uso                                                              | Variantes                                                 |
| ----------- | ---------------------------------------------------------------- | --------------------------------------------------------- |
| `Button`    | Acciones primarias y CTAs. Convierte a `<a>` si recibe `href`.   | `primary` (default), `secondary`, `ghost` × `sm/md/lg`    |
| `Container` | Wrapper con max-width responsive y padding lateral.              | `sm` (672), `md` (768), `lg` (1024, default), `xl` (1280) |
| `Heading`   | Encabezados con nivel semántico independiente del tamaño visual. | `level: 1-6`, `visual: display/h1-h6`                     |
| `Prose`     | Wrapper para contenido largo (blog, descripciones de servicio).  | —                                                         |
| `Card`      | Superficie con padding y elevación.                              | `padding: none/sm/md/lg`, `elevation: none/soft/lifted`   |
| `Field`     | Wrapper de formulario: label + control + hint/error.             | —                                                         |
| `Input`     | Texto, email, tel, search, password.                             | `type: text/email/tel/url/search/password`                |
| `Textarea`  | Texto largo.                                                     | `rows`, `maxlength`                                       |
| `Select`    | Lista desplegable nativa, estilada.                              | `options: { value, label }[]`                             |

## Reglas

- **Mobile-first**: todos se diseñan a 375 px primero. Las clases responsive empiezan sin prefijo y suben con `sm:`, `md:`, `lg:`, `xl:`.
- **Touch targets**: `min-h-11` (44 px) garantizado en `Button`, `Input`, `Select`. Reforzado a nivel global desde `tokens.css` con `@media (pointer: coarse)`.
- **Foco**: el outline visible viene del `:focus-visible` global en `tokens.css`. Nunca quitarlo en componentes.
- **`hover:` nunca en solitario**: cualquier interacción crítica también funciona con tap/click.
- **Tipografía fluida**: `text-*` usa `clamp()` desde los tokens, no requiere breakpoints.

## Cuándo crear un componente nuevo

- Si lo usas en **dos sitios distintos** y la API es estable, sí.
- Si solo lo necesitas una vez, vive como markup en la página.
- Si pasa de **120 líneas**, divídelo. Si un `.astro` pasa de **200 líneas**, no se mergea.

## Showcase

`/design-system` renderiza todos los primitivos en condiciones reales (con `noindex` + bloqueo en `robots.txt` + exclusión del sitemap). Los tests E2E de Playwright (`tests/e2e/design-system.spec.ts`) lo recorren en 3 viewports: 375 / 768 / 1280.
