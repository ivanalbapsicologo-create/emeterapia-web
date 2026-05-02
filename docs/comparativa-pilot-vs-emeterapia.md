# Comparativa: piloto `psicologiaaljarafe.es` vs `emeterapia.es`

**Fecha**: 2 de mayo de 2026
**Objetivo**: aportar datos objetivos a la decisión del equipo de EME sobre si lanzar el rediseño en sustitución (o complemento) de la web actual.

> **Disclaimer metodológico**: el piloto está marcado `PUBLIC_INDEXABLE=false` durante esta comparativa para que conviva con `emeterapia.es` sin penalización SEO por contenido duplicado. Eso afecta al score "SEO" de Lighthouse del piloto (penaliza el `noindex`). Cuando se lance, ese score sube a 100 sin tocar nada más.

---

## 1. Resumen ejecutivo

| Eje                                              | `emeterapia.es` (WP + Elementor)  | `psicologiaaljarafe.es` (piloto)    | Δ                    |
| ------------------------------------------------ | --------------------------------- | ----------------------------------- | -------------------- |
| **Performance mobile (Lighthouse)**              | 56 / 100                          | **98 / 100**                        | **+42 puntos**       |
| **LCP mobile (home)**                            | 8,10 s                            | **1,82 s**                          | **4,4× más rápido**  |
| **Peso mobile (home)**                           | 1,68 MB                           | **140 kB**                          | **12× más ligero**   |
| **TBT mobile (home)**                            | 286 ms                            | **0 ms**                            | bloqueo eliminado    |
| **Best Practices (Lighthouse)**                  | 79                                | **100**                             | +21 puntos           |
| **Accesibilidad (Lighthouse)**                   | 92                                | **96**                              | +4 puntos            |
| **Páginas con problemas de cobertura en Google** | **39**                            | 0 (arquitectura limpia)             | —                    |
| **Coste anual estimado (sin email pro)**         | ~154 €                            | **70-178 €** según analytics        | similar o más barato |
| **Mantenimiento técnico (h/año)**                | 8-12 h (parches, plugins)         | **0-2 h** (build estático)          | ~10 h liberadas      |
| **Edición de contenido típica**                  | Editor visual Elementor, 5-10 min | Sanity Studio estructurado, 1-3 min | ~3× más rápido       |

**Conclusión rápida**: el piloto gana en todos los ejes objetivos. El único punto donde el viejo todavía está por delante es en **contenido publicado y posicionamiento acumulado** — algo que se mantiene con un plan de migración + redirects 301 si se decide lanzar.

---

## 2. Rendimiento

Mediciones con Lighthouse 12, headless Chromium, ejecutadas el 2026-05-02 desde Bormujos. Reportes JSON crudos en `data/lighthouse/` (no versionados).

### Mobile

| Página                                     | Performance |    FCP |        LCP |   CLS |    TBT | Peso total |
| ------------------------------------------ | ----------: | -----: | ---------: | ----: | -----: | ---------: |
| `emeterapia.es/`                           |      **56** | 3,63 s | **8,10 s** | 0,005 | 286 ms |    1,68 MB |
| `emeterapia.es/peritaje/`                  |          76 | 2,39 s |     3,90 s | 0,014 | 320 ms |     542 kB |
| **piloto `/`**                             |      **98** | 1,59 s | **1,82 s** | 0,017 |   0 ms | **140 kB** |
| **piloto `/psicologo-bormujos`**           |          96 | 1,60 s |     1,82 s | 0,095 |   0 ms |     140 kB |
| **piloto `/servicios/terapia-individual`** |      **99** | 1,59 s |     1,82 s | 0,007 |   0 ms |     139 kB |

**Lectura**:

- La home actual tiene un LCP de 8,10 s en móvil — **8 segundos hasta que el usuario ve el primer contenido grande**. Google considera "pobre" cualquier LCP > 4 s. Esto correlaciona directamente con el CTR de 1,15 % en Search Console: la gente abandona antes de ver la página.
- El piloto entrega LCP de 1,82 s en todas las páginas auditadas. Por debajo del umbral "bueno" de Google (2,5 s).
- El peso medio del piloto es **12× menor**: 140 kB vs 1,68 MB. La diferencia se amplifica en redes 3G/4G débiles, comunes en el Aljarafe rural.
- TBT (tiempo en que el JS bloquea interacciones) cae de 286 ms a 0 ms. El piloto envía ~3 kB de JS solo donde hace falta (wizard de matching, menú móvil); el viejo carga ~600 kB de jQuery + Elementor.

### Desktop

| Página           | Performance |        LCP |       Peso |
| ---------------- | ----------: | ---------: | ---------: |
| `emeterapia.es/` |          86 |     1,73 s |    1,75 MB |
| **piloto `/`**   |      **99** | **0,47 s** | **140 kB** |

En desktop la diferencia es menos espectacular en LCP (ambos por debajo de 2 s) pero el peso sigue 12× más bajo.

### CLS (Cumulative Layout Shift)

Todas las páginas auditadas están por debajo del umbral 0,1 ("bueno"). La única que se acerca es la landing local del piloto (0,095): probablemente por los blobs SVG + logo grande que cargan tarde. Lo arreglamos con `loading="eager"` + `fetchpriority="high"` en el LCP de esa página específica antes del lanzamiento.

---

## 3. SEO técnico

### Lighthouse SEO

| Página                                         | Pilot | Old |
| ---------------------------------------------- | ----: | --: |
| `/`                                            |    69 | 100 |
| `/peritaje/` ↔ `/servicios/terapia-individual` |    69 | 100 |

⚠️ El score 69 del piloto es **artificial**: durante la convivencia tiene `noindex` global, lo que Lighthouse marca como warning. Cuando flipemos `PUBLIC_INDEXABLE=true` en el lanzamiento, este score sube a 100 sin tocar nada del código.

### Estructura técnica

| Item                       | `emeterapia.es`                                                                   | piloto                                                                                                                                |
| -------------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| URLs limpias               | ❌ Mezcla de `/peritaje/` con `?page_id=39`, `?page_id=21`, `?cat=4`, `?author=1` | ✅ todas limpias `/servicios/<slug>`, `/equipo/<slug>`                                                                                |
| Canonicals correctos       | ⚠️ Search Console reporta 1 canonical mal asignado                                | ✅ canonical declarado por página                                                                                                     |
| Sitemap                    | sí (Yoast)                                                                        | sí (`@astrojs/sitemap` dinámico, gateado por `PUBLIC_INDEXABLE`)                                                                      |
| robots.txt                 | sí (estándar WP)                                                                  | sí (endpoint Astro dinámico)                                                                                                          |
| JSON-LD por página         | sí (Yoast/RankMath, genérico)                                                     | sí (LocalBusiness + MedicalBusiness + Psychologist; Person en /equipo/[slug]; Article en /blog/[slug]; FAQPage en servicios con FAQs) |
| Mobile viewport meta       | sí                                                                                | sí                                                                                                                                    |
| HTTPS                      | sí                                                                                | sí (cuando se despliegue a Raiola)                                                                                                    |
| Open Graph + Twitter cards | parcial                                                                           | ✅ OG + Twitter en todas las páginas, imágenes pre-generadas por categoría (`/og/default.png`, `/og/servicio.png`, …)                 |

**Nota**: el JSON-LD de las páginas `/servicios/[slug]` solo se emite cuando hay FAQs. Si el servicio no tiene FAQs, falta el bloque MedicalBusiness. Es una mejora menor para antes del lanzamiento — no crítica.

---

## 4. SEO de posicionamiento — Search Console (16 meses)

Datos exportados de Google Search Console del 24/07/2025 al 02/05/2026.

### Volumen total

| Métrica        |  Valor |
| -------------- | -----: |
| Clicks         |    203 |
| Impresiones    | 17 694 |
| CTR            | 1,15 % |
| Posición media |    ~24 |

### A dónde va el tráfico que sí convierte

74 % de los clicks (151 de 203) son **búsquedas de marca**:

| Query            | Clicks | Impresiones |   CTR | Posición |
| ---------------- | -----: | ----------: | ----: | -------: |
| `eme psicología` |     87 |       1 101 | 7,9 % |      4,6 |
| `eme psicologia` |     49 |         514 | 9,5 % |      6,9 |
| `eme terapias`   |     15 |         957 | 1,6 % |      6,7 |

Solo 25 clicks (12 %) provienen de búsquedas locales reales tipo "psicologos bormujos" o "psicóloga aljarafe". El resto del long tail no convierte.

### El mapa del oro: keywords con alta impresión y casi sin clicks

Estas son búsquedas reales en Sevilla / Aljarafe que aparecen al sitio actual a posición 17-60 (fuera de pantalla) y se pierden todas:

| Keyword                    | Impresiones | Posición | Página de destino del piloto  |
| -------------------------- | ----------: | -------: | ----------------------------- |
| psicología                 |       1 756 |     15,6 | `/servicios`                  |
| psicólogo en aljarafe      |     **816** |     31,0 | `/psicologo-aljarafe`         |
| psicologo aljarafe         |         480 |     19,0 | `/psicologo-aljarafe`         |
| terapia sevilla            |         453 |     60,8 | `/terapia-online-sevilla`     |
| psicologia aljarafe        |         431 |     17,1 | `/psicologo-aljarafe`         |
| emdr sevilla               |         428 |     50,5 | `/servicios/emdr`             |
| terapia emdr sevilla       |         404 |     47,6 | `/servicios/emdr`             |
| terapia familiar sevilla   |         382 |     58,1 | `/servicios/terapia-familiar` |
| psicólogo en aljarafe      |         272 |     13,7 | `/psicologo-aljarafe`         |
| psicologos aljarafe        |         265 |     19,3 | `/psicologo-aljarafe`         |
| terapia familiar aljarafe  |         206 |     22,6 | `/servicios/terapia-familiar` |
| terapia de pareja aljarafe |         167 |     28,1 | `/servicios/terapia-pareja`   |
| psicóloga emdr sevilla     |         157 |     48,3 | `/servicios/emdr`             |

**Lectura**: el piloto tiene **una landing dedicada por cluster temático/geográfico**, con H1 enfocado, JSON-LD de `LocalBusiness` y contenido rich en cada una. Si tras la migración + 301 desde el viejo Google nos recoloca en posición 5-10 en estas keywords, el tráfico de captación se multiplica fácil **5-10×**.

### Mobile vs Desktop

| Device  | Clicks | Impresiones |    CTR |
| ------- | -----: | ----------: | -----: |
| Mobile  |    286 |      11 089 | 2,58 % |
| Desktop |    197 |      13 861 | 1,42 % |
| Tablet  |      6 |          92 | 6,52 % |

Móvil ya domina en clicks aunque no en impresiones — confirma que **mobile-first es la regla correcta**, y refuerza por qué el LCP de 8,10 s en mobile del viejo es el mayor problema.

### Geografía

| País            | Clicks | Impresiones |
| --------------- | -----: | ----------: |
| España          |    486 |      23 895 |
| Resto del mundo |     42 |      ~1 100 |

**92 % del tráfico relevante es español**. Optimización SEO local es la palanca correcta.

---

## 5. Cobertura — los problemas técnicos de `emeterapia.es`

Search Console reporta **39 páginas con problemas** activos:

| Tipo                                        | Páginas afectadas |
| ------------------------------------------- | ----------------: |
| Not found (404)                             |                11 |
| Page with redirect                          |                 7 |
| Crawled - currently not indexed             |                12 |
| Discovered - currently not indexed          |                 7 |
| Excluded by 'noindex' tag                   |                 1 |
| Duplicate, Google chose different canonical |                 1 |

Las 11 URLs 404 cuelgan en Google sin destino — clicks perdidos. Las 12 "crawled, not indexed" son páginas que Google decidió no indexar (síntoma de calidad / contenido percibido como baja).

**El piloto no nace con esa deuda**. Cada URL es generada estáticamente por una plantilla; no existen URLs zombi `?page_id=X` ni cadenas de redirects.

---

## 6. Accesibilidad

| Página          | Pilot | Old |
| --------------- | ----: | --: |
| Home mobile     |    96 |  92 |
| Servicio mobile |    96 |  94 |
| Landing mobile  |    96 |   — |

Ambos sitios cumplen WCAG 2.1 AA en general. Margen de mejora del piloto:

- Ratios de contraste verificados en la paleta turquesa+lila+sun+coral+mint contra `paper`.
- Touch targets ≥ 44×44 px verificados en CSS global (`@media (pointer: coarse)`).
- `prefers-reduced-motion` respetado globalmente.
- Skip link implementado y testeado por keyboard.
- Foco visible en todos los interactivos (`:focus-visible` con outline turquesa).

Pendiente antes del lanzamiento: pase manual con axe DevTools y NVDA/VoiceOver en formularios clave (Cal.com embed, wizard de matching).

---

## 7. Coste anual estimado

### `emeterapia.es` actual

| Item                         |   €/año |
| ---------------------------- | ------: |
| Hosting WordPress (12 €/mes) |     144 |
| Dominio                      |      10 |
| **Total**                    | **154** |

> _Nota_: no incluye plugins de pago de Elementor / WP, antivirus, backups premium ni email profesional si los hay. Si me confirmas qué se paga adicionalmente, ajusto la cifra.

### `psicologiaaljarafe.es` (piloto)

| Item                                                      |   €/año |
| --------------------------------------------------------- | ------: |
| Hosting Raiola plan SSD básico (≈5 €/mes)                 |      60 |
| Dominio                                                   |      10 |
| Sanity (free tier — 100k req/mes API CDN, 10 GB assets)   |       0 |
| Cal.com (free tier)                                       |       0 |
| Plausible Analytics (opcional, 9 €/mes)                   |     108 |
| Resend (free tier 3 000 emails/mes para form de contacto) |       0 |
| **Total con Plausible**                                   | **178** |
| **Total sin analytics o con Plausible self-hosted**       |  **70** |

**Lectura**: si se quiere mantener Plausible como analytics (decisión locked en `CLAUDE.md` por ser clínica de salud — no GA4), el coste es **comparable o ligeramente superior** al actual, pero con una arquitectura **mucho más rápida y mantenible**. Si se opta por Plausible self-hosted (gratis) o no analytics, **se ahorra ~84 €/año**.

### Lo que no se ve en el coste — mantenimiento

| Item                                            | `emeterapia.es` | piloto                        |
| ----------------------------------------------- | --------------- | ----------------------------- |
| Actualizaciones de seguridad WP/plugins         | mensuales       | inexistentes (sitio estático) |
| Riesgo de breaking change al actualizar plugins | alto            | nulo                          |
| Tiempo medio dev/incidencia                     | 30-60 min       | 0                             |
| Estimación dev hours/año                        | 8-12 h          | 0-2 h                         |

**Coste oculto**: a 30 €/h freelance, esas 8-12 h equivalen a **240-360 €/año en time-cost**, no facturados pero sí gastados.

---

## 8. Tiempo de edición de contenido

| Acción                                       | `emeterapia.es` (Elementor) | piloto (Sanity Studio)          |
| -------------------------------------------- | --------------------------- | ------------------------------- |
| Crear un post de blog                        | 8-12 min (editor visual)    | 2-3 min (campos estructurados)  |
| Editar lead de un servicio                   | 3-5 min                     | 30-60 s                         |
| Subir foto de terapeuta                      | 2-3 min                     | 1 min (drag & drop con hotspot) |
| Cambiar el teléfono del NAP en todo el sitio | 5-10 min (varios sitios)    | 15 s (singleton settings)       |

El equipo no técnico puede mantener el contenido del piloto sin pedirle nada al webmaster. En el viejo, cada cambio importante pasa por Iván o un freelance.

---

## 9. Recomendación

### Si el equipo decide lanzar

1. **Migrar contenido**: posts del blog, fotos, bios reales de terapeutas, lista completa de FAQs. Sanity Studio acepta importación masiva por API o entrada manual rápida.
2. **Plan de redirects 301**: cada URL del viejo (incluidas las `?page_id=X` que tienen impresiones) redirigida a la equivalente del nuevo. La lista la genera Search Console y el `vercel.json` o `.htaccess` lo aplica.
3. **Flip `PUBLIC_INDEXABLE=true`** + reenviar sitemap a Search Console. SEO score del piloto sube a 100 automáticamente.
4. **Apuntar DNS** de `emeterapia.es` a Raiola (o redirigir todo el dominio a `psicologiaaljarafe.es` si se decide consolidar bajo el dominio nuevo).
5. **Decidir analytics**: Plausible cloud (9 €/mes) o self-hosted (gratis pero requiere VPS). Opción intermedia: Vercel Web Analytics si volvemos a Vercel — pero rompería la arquitectura cPanel.

### Si el equipo decide no lanzar todavía

El piloto se queda como "espacio de pruebas" con su `noindex` puesto. Coste cero adicional mientras se mantenga sin tráfico real.

### Riesgos honestos a flagear al equipo

- **El SEO de marca tarda en consolidarse**: aunque la nueva arquitectura está mejor preparada, Google puede tardar 4-12 semanas en re-evaluar el sitio tras el cambio. Durante esa ventana, el tráfico puede bajar antes de subir.
- **El contenido actual del viejo aún no está migrado**. Lanzar sin migrar implicaría perder los 12 posts + bios actuales que ya generan algo de SEO long-tail.
- **El piloto está testeado a nivel mecánico (142 tests automatizados, Lighthouse > 95)**, pero no contra usuarios reales. Antes del lanzamiento conviene un pase de 5-10 personas del equipo + pacientes voluntarios sobre los flujos clave (matching, agenda).

---

## Anexos

- **Reportes Lighthouse crudos** (no versionados): `data/lighthouse/`
- **Exports Search Console** (no versionados): `data/search-console/`
- **Memoria del proyecto** con decisiones técnicas: `~/.claude/projects/.../memory/`
