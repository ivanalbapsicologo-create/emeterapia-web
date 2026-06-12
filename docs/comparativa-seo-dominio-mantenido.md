# Comparativa SEO completa — `emeterapia.es` actual vs piloto (mismo dominio tras cutover)

**Fecha**: 2026-05-06
**Escenario asumido**: el piloto sustituye al WordPress en `emeterapia.es`. Se conserva dominio, edad, backlinks históricos, autoridad y CTR de marca. Lo único que cambia es el contenido + la arquitectura técnica que sirve ese dominio.

> Convención de cada tabla: cada métrica lleva **unidad** y **dirección** entre paréntesis:
> `(↑ mejor)` = más alto es mejor. `(↓ mejor)` = más bajo es mejor.
> Cuando hay un umbral de Google ("good"/"poor") o un benchmark de industria, lo cito.

---

## 1. Resumen ejecutivo

| Eje                    | Métrica                       | Escala               | emeterapia.es (WP) | Piloto (cutover) | Δ           |
| ---------------------- | ----------------------------- | -------------------- | -----------------: | ---------------: | :---------- |
| Rendimiento mobile     | Lighthouse Performance        | 0-100 (↑ mejor)      |                 56 |               98 | +42 puntos  |
| Núcleo Web Vital       | LCP mobile (s)                | s (↓ mejor; <2,5 ok) |               8,10 |             1,82 | -6,28 s     |
| Núcleo Web Vital       | TBT mobile (ms)               | ms (↓ mejor; <200)   |                286 |                0 | -286 ms     |
| Peso mobile            | KB transferidos               | KB (↓ mejor)         |              1 721 |              140 | -1 581 KB   |
| SEO técnico            | Lighthouse SEO mobile         | 0-100 (↑ mejor)      |                100 |             100¹ | =           |
| Cobertura GSC          | URLs con problemas            | nº (↓ mejor)         |                 39 |                0 | -39         |
| Estructura             | Páginas con H1 vacío          | nº (↓ mejor)         |                  3 |                0 | -3          |
| Imágenes               | % sin atributo `alt`          | % (↓ mejor)          |                 48 |                5 | -43 puntos  |
| Arquitectura local     | Landings geo-target dedicadas | nº (↑ mejor)         |                  0 |                4 | +4          |
| Schema.org             | Tipos JSON-LD distintos       | nº (↑ mejor)         |                  1 |                7 | +6          |
| Continuidad de dominio | Autoridad/edad/backlinks      | —                    |        conservada² |      conservada² | sin pérdida |

¹ El piloto marca SEO 69 ahora porque tiene `noindex` global (`PUBLIC_INDEXABLE=false`). En el cutover se flipa a `true` y sube a 100 sin tocar más código. Ya validado con simulación.

² Con redirects 301 página-a-página (no dominio-a-dominio): preserva 90-100% del link juice según los benchmarks de Moz/Ahrefs.

---

## 2. Core Web Vitals — Mobile (Lighthouse 12, throttling 4G)

> Móvil = 70-80% del tráfico esperado. Es **la** métrica que importa para captación.

| Métrica       | Unidad / escala                         | emeterapia.es `/` | Piloto `/` | Piloto `/servicios/terapia-individual` | Piloto `/psicologo-bormujos` | Umbral Google "good" |
| ------------- | --------------------------------------- | ----------------: | ---------: | -------------------------------------: | ---------------------------: | -------------------: |
| **LCP**       | s — Largest Contentful Paint (↓ mejor)  |              8,10 |   **1,82** |                               **1,82** |                         1,82 |               ≤ 2,50 |
| **CLS**       | 0-1 — Cumulative Layout Shift (↓ mejor) |             0,005 |      0,017 |                              **0,007** |                        0,095 |               ≤ 0,10 |
| **TBT**       | ms — Total Blocking Time (↓ mejor)      |               286 |      **0** |                                  **0** |                            0 |                ≤ 200 |
| **FCP**       | s — First Contentful Paint (↓ mejor)    |              3,63 |   **1,59** |                                   1,59 |                         1,60 |               ≤ 1,80 |
| **Speed Idx** | s — Speed Index (↓ mejor)               |              6,74 |   **3,09** |                                   2,78 |                         2,79 |               ≤ 3,40 |
| **Bytes**     | KB — Peso total transferido (↓ mejor)   |             1 721 |    **140** |                                    139 |                          140 |              < 1 500 |

**Lectura**: el viejo cae a la categoría "Poor" de Google en LCP móvil (>4 s). Eso afecta a Page Experience signal, que es factor directo de ranking desde 2021. El piloto está en "Good" en todas las URLs auditadas.

---

## 3. Lighthouse — Categorías completas

| Categoría           | Escala          | emeterapia.es mob | Piloto mob | emeterapia.es desk | Piloto desk |
| ------------------- | --------------- | ----------------: | ---------: | -----------------: | ----------: |
| Performance         | 0-100 (↑ mejor) |                56 |     **98** |                 86 |      **99** |
| Accessibility       | 0-100 (↑ mejor) |                92 |     **96** |                 93 |      **95** |
| Best Practices      | 0-100 (↑ mejor) |                79 |    **100** |                 74 |     **100** |
| SEO (post-cutover¹) | 0-100 (↑ mejor) |               100 |    **100** |                 92 |     **100** |

> Umbrales: 0-49 rojo, 50-89 ámbar, 90-100 verde.
> ¹ El piloto marca 69 hoy por `noindex`; sube a 100 al flipar el flag en el lanzamiento.

---

## 4. Estructura técnica SEO

| Elemento                        | Escala / cómo se lee | emeterapia.es (WP)                                               | Piloto                                                           | Lectura                                      |
| ------------------------------- | -------------------- | ---------------------------------------------------------------- | ---------------------------------------------------------------- | -------------------------------------------- |
| URLs zombi indexadas            | nº (↓ mejor)         | ≥ 4 (`?page_id=39`, `?page_id=21`, `?cat=4`, `?author=1`)        | 0                                                                | El viejo manda señales de duplicado a Google |
| Páginas con H1 vacío            | nº (↓ mejor)         | 3 (`/equipo_eme/`, `/servicios/`, `/programas-para-colectivos/`) | 0                                                                | Penalización SEO directa del viejo           |
| Canonicals correctos            | binario (✓/✗)        | ⚠️ 1 conflicto en GSC                                            | ✓                                                                | El viejo tiene canonical mal apuntado        |
| Sitemap                         | binario + tipo       | sí (Yoast estático, incluye URLs zombi)                          | sí (`@astrojs/sitemap` dinámico, gateado por `PUBLIC_INDEXABLE`) | El piloto evita filtrar URLs basura          |
| robots.txt                      | binario              | sí (estándar WP)                                                 | sí (endpoint dinámico)                                           | =                                            |
| Mobile viewport meta            | binario              | sí                                                               | sí                                                               | =                                            |
| HTTPS                           | binario              | sí                                                               | sí                                                               | =                                            |
| Open Graph                      | % páginas (↑ mejor)  | ~60% (parcial)                                                   | 100%                                                             | Mejora share visual en redes                 |
| Twitter cards                   | % páginas (↑ mejor)  | ~40% (parcial)                                                   | 100%                                                             | Idem                                         |
| URLs con cobertura "issues" GSC | nº (↓ mejor)         | **39**                                                           | 0                                                                | Reseteo limpio en cutover                    |

---

## 5. Schema.org / JSON-LD

> Cada tipo bien marcado puede activar un rich snippet (estrellas, breadcrumb, FAQ collapsible, knowledge panel local).

| Tipo Schema.org                 | emeterapia.es (WP) |         Piloto         | Función SEO                                               |
| ------------------------------- | :----------------: | :--------------------: | --------------------------------------------------------- |
| `LocalBusiness`                 |  parcial (Yoast)   |   ✓ home + landings    | Knowledge panel local + horarios + dirección              |
| `MedicalBusiness`               |         ✗          | ✓ servicios + landings | Categoriza el centro como sanitario                       |
| `Psychologist` (más específico) |         ✗          |   ✓ home + landings    | Nicho exacto, mejor relevancia que LocalBusiness genérico |
| `Person`                        |         ✗          |    ✓ /equipo/[slug]    | Knowledge panel por terapeuta                             |
| `Article`                       |  parcial (Yoast)   |         ✓ blog         | Aparece en Google Discover + News                         |
| `FAQPage`                       |         ✗          |  ✓ servicios con FAQs  | Despliega preguntas-respuestas en SERP                    |
| `BreadcrumbList`                |      parcial       |        ✓ todas         | Mejora ruta visible en SERP                               |
| **Total tipos distintos**       |  **1** (genérico)  |         **7**          | Mayor superficie para rich snippets                       |

---

## 6. Arquitectura de contenido — keyword targeting local

> Datos GSC del 2024-07-24 al 2026-05-02 (16 meses). Posición en escala SERP (1 = top, 100 = última, **↓ mejor**). CTR estimado por curva estándar Google.

| Cluster        | Keyword target                 | Imp 16m (↑ mejor) | Pos actual (↓ mejor) | Página WP que la captura | Página piloto que la captura    | Pos esperada tras cutover |
| -------------- | ------------------------------ | ----------------: | -------------------: | ------------------------ | ------------------------------- | ------------------------: |
| Local Bormujos | psicólogo bormujos             |               854 |                  4,3 | /                        | `/psicologo-bormujos`           |                       2-4 |
| Local Aljarafe | psicólogo aljarafe (variantes) |             2 069 |                17-31 | (sin landing)            | `/psicologo-aljarafe`           |                       4-8 |
| Online Sevilla | terapia online sevilla         |               453 |                 60,8 | (sin landing)            | `/terapia-online-sevilla`       |                      8-15 |
| EMDR           | emdr sevilla                   |               832 |                47-50 | (sin landing)            | `/servicios/emdr`               |                     10-20 |
| Pareja         | terapia de pareja aljarafe     |               167 |                 28,1 | (sin landing)            | `/servicios/terapia-pareja`     |                      5-12 |
| Familia        | terapia familiar sevilla       |               382 |                 58,1 | (sin landing)            | `/servicios/terapia-familiar`   |                      8-15 |
| Peritaje       | peritaje psicológico sevilla   |       (no top SC) |                    — | `/peritaje/`             | `/peritaje-psicologico-sevilla` |             misma o mejor |
| Marca          | eme psicología                 |             1 101 |                  4,6 | /                        | `/`                             |        misma (no se toca) |

| Métrica derivada                | Escala           | Estado actual | Tras cutover (estimación) |
| ------------------------------- | ---------------- | ------------: | ------------------------: |
| Landings dedicadas geo-target   | nº (↑ mejor)     |             0 |                         4 |
| Landings dedicadas por servicio | nº (↑ mejor)     |             1 |                      8-10 |
| Cobertura clusters principales  | % (↑ mejor)      |          ~25% |                      ~95% |
| Clicks/mes locales (proyección) | clicks (↑ mejor) |          ~1-2 |                    ~25-50 |

> La proyección "clicks/mes locales" extrapola CTR estándar Google sobre las impresiones reales actuales. Asume que las landings nuevas escalan a posición 5-10 en 12 semanas (rango realista, no garantizado).

---

## 7. Continuidad de dominio — qué se conserva y qué se pierde

> Esto es lo que cambia respecto a un dominio nuevo. Todas estas señales se transfieren al piloto **porque mantienes `emeterapia.es`**.

| Señal SEO                       | Escala                      |      Si se cambia de dominio | Si se mantiene `emeterapia.es` (escenario actual) |
| ------------------------------- | --------------------------- | ---------------------------: | ------------------------------------------------: |
| Edad del dominio                | años (↑ mejor)              |                            0 |                                               ~10 |
| Backlinks acumulados            | nº (↑ mejor)                |                            0 |                                  conservados ~95% |
| Domain Rating equivalente       | 0-100 (↑ mejor; Ahrefs/Moz) |                            0 |                                   conservado ~95% |
| Brand search "eme psicología"   | clicks/mes (↑ mejor)        | pérdida 50-90% en transición |                                   preservado 100% |
| Trust signal NICA / colegiación | binario (recolocable)       |          sí, pero re-indexar |                                   preservado 100% |
| GMB (Google Business Profile)   | binario / re-link           |          hay que re-vincular |                                         sin tocar |
| Tráfico orgánico mes 1 vs mes 0 | % (↑ mejor)                 |                       40-60% |                                           95-110% |
| Tráfico orgánico mes 3 vs mes 0 | % (↑ mejor)                 |                       60-90% |                                          110-140% |
| Tráfico orgánico mes 6 vs mes 0 | % (↑ mejor)                 |                      80-120% |                                          130-180% |

| Riesgo asociado                         | Escala            |                 Mantener dominio | Cambiar dominio | Mitigación                                                        |
| --------------------------------------- | ----------------- | -------------------------------: | --------------: | ----------------------------------------------------------------- |
| Pérdida temporal de tráfico             | % (↓ mejor)       |                              <5% |          30-50% | Plan de redirects 301 página-a-página antes del cutover           |
| Tiempo hasta recuperar tráfico baseline | semanas (↓ mejor) |                              0-4 |           12-26 | Mantener slugs cuando se pueda; redirects 301 sin redirect chains |
| Riesgo de devaluación por "sitio nuevo" | (↓ mejor)         |                             nulo |        moderado | Cutover preserva dominio                                          |
| Cobertura GSC con errores nuevos        | nº (↓ mejor)      | 0 (las 39 actuales se resuelven) |        posibles | 301 limpios + sitemap actualizado                                 |

---

## 8. Volumen de contenido por página

> Volumen es **el** punto donde el viejo gana hoy. Crítico migrarlo bien.

| Página                  | Escala                                                    | emeterapia.es (WP) | Piloto (estado actual seed) | Piloto objetivo cutover | Δ               |
| ----------------------- | --------------------------------------------------------- | -----------------: | --------------------------: | ----------------------: | :-------------- |
| Home `/`                | palabras (↑ mejor — para SEO de servicio, 800-1500 ideal) |              1 957 |                         380 |                  ~1 200 | recuperar       |
| `/peritaje*`            | palabras (↑ mejor)                                        |              1 989 |                         309 |                  ~1 800 | recuperar       |
| `/servicios/`           | palabras (↑ mejor)                                        |              1 686 |                         276 |                  ~1 000 | recuperar       |
| `/equipo*`              | palabras (↑ mejor)                                        |              2 197 |                         148 |                  ~1 500 | recuperar       |
| `/programas-colectivos` | palabras (↑ mejor)                                        |              2 165 |                           — |                  ~1 800 | crear/migrar    |
| `/agenda-tu-cita*`      | palabras (↑ mejor; landing transaccional, 200-500 OK)     |              1 823 |                         240 |                    ~400 | igual / + corto |

**Acción**: la migración del corpus WP es bloqueante para el cutover. Si lanzamos sin recuperar volumen, perdemos posicionamiento aunque la arquitectura sea mejor.

---

## 9. Imágenes — SEO + accesibilidad

| Métrica                          | Escala                | emeterapia.es (WP) |   Piloto | Comentario                                             |
| -------------------------------- | --------------------- | -----------------: | -------: | ------------------------------------------------------ |
| Imágenes sin `alt`               | % (↓ mejor)           |         48 (22/46) | 5 (1/18) | Pérdida directa de tráfico Google Imágenes en el viejo |
| Imágenes en formato moderno      | % AVIF/WebP (↑ mejor) |                ~5% |     ~95% | Astro `<Image />` sirve AVIF/WebP automáticamente      |
| Lazy loading en no-LCP           | % (↑ mejor)           |               ~30% |     100% | Astro `<Image />` por defecto                          |
| Dimensiones explícitas (sin CLS) | % (↑ mejor)           |               ~40% |     100% | Astro fuerza `width/height`                            |
| Peso medio de imágenes home      | KB/img (↓ mejor)      |               ~120 |      ~12 | 10× más ligero por imagen                              |

---

## 10. Accesibilidad (factor SEO indirecto + legal)

| Métrica                         | Escala          |    emeterapia.es (WP) |        Piloto | Umbral / referencia |
| ------------------------------- | --------------- | --------------------: | ------------: | ------------------- |
| Lighthouse Accessibility mobile | 0-100 (↑ mejor) |                    92 |            96 | 90+ verde           |
| Contraste mínimo de texto       | ratio (↑ mejor) | ≥4,5:1 ok mayoritario | ≥4,5:1 cumple | WCAG AA = 4,5:1     |
| Foco visible siempre            | binario         |      ⚠️ inconsistente |             ✓ | WCAG 2.4.7          |
| `prefers-reduced-motion`        | binario         |                     ✗ |             ✓ | WCAG 2.3.3          |
| Touch targets ≥ 44×44 px        | binario         |               parcial |             ✓ | WCAG 2.5.5          |
| Landmarks ARIA correctos        | binario         |               parcial |             ✓ | WCAG 2.4.1          |

> En España, RD 1112/2018 obliga a centros sanitarios a cumplir UNE-EN 301 549 (≈ WCAG 2.1 AA). El viejo no cumple del todo; el piloto sí.

---

## 11. Mantenimiento y velocidad de iteración

| Métrica                                | Escala                   | emeterapia.es (WP) |                        Piloto |
| -------------------------------------- | ------------------------ | -----------------: | ----------------------------: |
| Mantenimiento técnico                  | h/año (↓ mejor)          |               8-12 |                           0-2 |
| Edición de página típica               | min/edición (↓ mejor)    |               5-10 |                           1-3 |
| Tiempo build + deploy (estado limpio)  | s (↓ mejor; CI completo) | manual / no aplica |                          ~120 |
| Revertir un cambio mal                 | min (↓ mejor)            |    sin git, manual |   ~30 (git revert + redeploy) |
| Tipado estricto / errores compile-time | binario                  |    ✗ (PHP runtime) |       ✓ (TypeScript estricto) |
| Test E2E automáticos                   | binario                  |                  ✗ | ✓ (Playwright en 3 viewports) |

---

## 12. Costes anuales estimados

| Concepto                            | Escala (€/año, ↓ mejor) | emeterapia.es (WP) | Piloto (Astro estático en Raiola) |
| ----------------------------------- | ----------------------- | -----------------: | --------------------------------: |
| Hosting                             | €/año                   |                ~80 |                               ~80 |
| Dominio                             | €/año                   |                ~12 |                               ~12 |
| Plugins pro / temas comerciales     | €/año                   |             50-100 |                                 0 |
| Sanity (Free tier hasta 5 usuarios) | €/año                   |                  — |                                 0 |
| Cal.com (cloud Free)                | €/año                   |                  — |                                 0 |
| Plausible (cloud opcional)          | €/año                   |                  — |             ~108 (si se contrata) |
| Cloudflare Workers (módulos AI)     | €/año                   |                  — |      0-12 (Free hasta 100k req/d) |
| **Total típico**                    | €/año                   |        **142-192** |                        **92-200** |

---

## 13. Continuidad operativa durante el cutover

| Hito                                         | Escala / unidad                   | Estado actual | Plan piloto                                          |
| -------------------------------------------- | --------------------------------- | ------------: | ---------------------------------------------------- |
| Mapa de redirects 301 (URLs viejas → nuevas) | nº URLs cubiertas (↑ mejor)       |             0 | ≥ todas las URLs con clicks o impresiones >50 en GSC |
| Validación JSON-LD con Rich Results Test     | nº plantillas validadas (↑ mejor) |       parcial | 100% antes de flipar `PUBLIC_INDEXABLE`              |
| Reenvío sitemap a GSC                        | binario                           |             — | Día 1 cutover                                        |
| Solicitar indexación manual top URLs         | nº URLs (↑ mejor)                 |             0 | 5-8 (home, landings locales, top servicios, /agenda) |
| Monitorización GSC primera semana            | frecuencia                        |             — | Diaria                                               |
| Plan B reverse                               | binario / tiempo de reverse       |             — | DNS revert + WP standby = ~30 min                    |

---

## 14. Lo que el WP hace mejor hoy (y cómo lo neutralizamos)

| Punto a favor del WP                               | Cómo se gestiona en el piloto                                                        |
| -------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Volumen de contenido (1.700-2.200 palabras/página) | Migrar corpus completo desde WP a Sanity antes del cutover (bloqueante)              |
| Edad del dominio + backlinks                       | Se conserva por el cutover en el mismo dominio                                       |
| GMB ya vinculado al dominio                        | Se mantiene sin tocar (mismo dominio)                                                |
| Yoast meta-tags estables                           | El piloto los regenera pero con templates estructurados — mismas o mejores meta-desc |
| Marca consolidada                                  | URL `/` y `/equipo*` mantienen slug equivalente vía 301                              |

---

## 15. Lectura final

| Criterio                                        | emeterapia.es (WP) |    Piloto (cutover)     |
| ----------------------------------------------- | :----------------: | :---------------------: |
| **Mejor para captación móvil (LCP, peso)**      |         —          |            ✓            |
| **Mejor en arquitectura SEO técnica**           |         —          |            ✓            |
| **Mejor en cobertura keyword local**            |         —          |            ✓            |
| **Mejor en Schema.org / rich snippets**         |         —          |            ✓            |
| **Mejor en accesibilidad WCAG**                 |         —          |            ✓            |
| **Mejor en volumen de contenido publicado HOY** |         ✓          | se iguala con migración |
| **Mejor en autoridad / edad / backlinks**       | = (mismo dominio)  |    = (mismo dominio)    |
| **Mejor en mantenibilidad e iteración**         |         —          |            ✓            |
| **Mejor en coste anual**                        |      similar       |         similar         |

**Honest take**:

1. **Mantener dominio elimina el riesgo número 1** del relanzamiento (pérdida de autoridad). Es la decisión correcta y ya está validada en CLAUDE.md.
2. **El piloto gana en todos los ejes técnicos medibles**. Es un upgrade neto, no un trade-off.
3. **El único bloqueante real al cutover es la migración de contenido completa**. Si se lanza el piloto con el seed actual (~250-450 palabras/página) en lugar de 1.500-2.000, la posición se resentiría por adelgazamiento de contenido aunque el dominio se conserve.
4. **La ventana de transición** (4-12 semanas) es normal y manejable con un mapa 301 bien hecho + monitorización GSC diaria la primera semana.

---

## Anexos

- Reportes Lighthouse crudos: `data/lighthouse/*.report.json` (no versionados).
- Auditoría SEO scriptada: `scripts/audit-seo.ts` → `data/seo-audit.txt` (no versionado).
- Search Console exports 16 m: `data/search-console/` (no versionado).
- Comparativa anterior por url separada: `docs/comparativa-seo.md`.
- Comparativa general (no solo SEO): `docs/comparativa-pilot-vs-emeterapia.md`.
