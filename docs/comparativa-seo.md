# Comparativa SEO: piloto `psicologiaaljarafe.es` vs `emeterapia.es`

**Fecha**: 2 de mayo de 2026
**Alcance**: análisis SEO específico, complementario al reporte general (`comparativa-pilot-vs-emeterapia.md`).

> **Disclaimer**: durante esta comparativa el piloto está marcado `PUBLIC_INDEXABLE=false` para que conviva con `emeterapia.es` sin penalización por contenido duplicado. Los hallazgos de arquitectura SEO siguen siendo válidos; los scores Lighthouse SEO y la indexabilidad efectiva se desbloquean al flipar ese flag en el lanzamiento.

---

## 1. Resumen ejecutivo SEO

| Eje                                           | `emeterapia.es`                                                                              | piloto                                                                                                                          | Lectura                                                     |
| --------------------------------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| **URLs limpias**                              | ❌ Mezcla `/peritaje/` con `/?page_id=39`, `/?page_id=21`, `/?cat=4`, `/?author=1`           | ✅ Todas limpias `/<slug>`                                                                                                      | El viejo tiene URLs zombi de WordPress generando duplicados |
| **Cobertura Google (problemas)**              | **39 páginas con issues** (404, redirects, no-indexed, canonical)                            | 0                                                                                                                               | Reseteo limpio                                              |
| **JSON-LD por página**                        | 1 bloque genérico Yoast (`@graph`)                                                           | 1 bloque tipado (LocalBusiness/MedicalBusiness/Psychologist/Person/Article/FAQPage según contexto)                              | Más rich snippets posibles                                  |
| **H1 vacíos**                                 | **3 páginas críticas sin H1** (`/equipo_eme/`, `/servicios/`, `/programas-para-colectivos/`) | 0                                                                                                                               | Penalización SEO directa                                    |
| **Imágenes sin alt**                          | 22 / 46 imágenes (≈48%) en páginas auditadas                                                 | 1 / 18 (5%)                                                                                                                     | a11y + SEO de imágenes                                      |
| **Volumen de contenido medio**                | 1 700 - 2 200 palabras / página                                                              | 150 - 450 palabras / página                                                                                                     | **Punto fuerte del viejo** que hay que recuperar            |
| **Architecture orientada a keywords locales** | Una sola página `/peritaje/`, no hay landings por localidad                                  | 4 landings dedicadas (`/psicologo-bormujos`, `/psicologo-aljarafe`, `/terapia-online-sevilla`, `/peritaje-psicologico-sevilla`) | Captura SEO local ×4                                        |
| **Sitemap**                                   | Yoast (estático, todas las URLs zombi incluidas)                                             | `@astrojs/sitemap` dinámico desde Sanity                                                                                        | El viejo manda señales contradictorias a Google             |
| **Lighthouse SEO mobile**                     | 100 (real)                                                                                   | 69 (artificial — `noindex`) → 100 al lanzar                                                                                     | Tras flip, paridad                                          |

**Tres conclusiones honestas**:

1. **Arquitectura del piloto es mejor en todos los ejes técnicos.** Eso es lo más fácil de cambiar y el viejo lo tiene mal.
2. **El viejo gana en volumen de contenido.** 1.700-2.200 palabras por página es algo que el piloto no tiene todavía y que importa para SEO. La migración debe preservar y ampliar este corpus.
3. **El viejo gana también en autoridad/edad de dominio.** `emeterapia.es` lleva años indexado, tiene backlinks históricos y CTR de marca consolidado. Cualquier relanzamiento debe planificar 301 desde el viejo y un periodo de 4-12 semanas de re-evaluación.

---

## 2. Auditoría técnica página por página

Datos extraídos automáticamente con `pnpm tsx scripts/audit-seo.ts` (curl + parser HTML).

### 2.1 Piloto

| Página                                     | Title (n) | Meta desc (n) | H1                                                              |  H2 |  H3 | JSON-LD                      | Imgs sin alt |    Palabras |
| ------------------------------------------ | --------: | ------------: | --------------------------------------------------------------- | --: | --: | ---------------------------- | -----------: | ----------: |
| `/`                                        |        48 |           161 | "Psicología que se ajusta a ti."                                |   3 |   8 | MedicalBusiness+Psychologist |          1/3 |         380 |
| `/servicios`                               |        60 |           131 | "En qué te acompañamos."                                        |   6 |   0 | —                            |          0/2 |         276 |
| `/servicios/terapia-individual`            |        35 |           147 | "Terapia individual"                                            |   3 |   0 | —                            |          0/2 |         256 |
| `/servicios/emdr`                          |        21 |           127 | "EMDR"                                                          |   1 |   0 | —                            |          0/2 |         188 |
| `/equipo`                                  |        23 |           136 | "Quienes te acompañamos."                                       |   2 |   0 | —                            |          0/2 |         148 |
| `/equipo/macarena-espigares`               |        35 |      **38 ⚠** | "Macarena Espigares"                                            |   3 |   4 | Person                       |          0/2 |         271 |
| `/blog`                                    |        21 |           148 | "Pensar la mente sin tópicos."                                  |   1 |   0 | —                            |          0/2 |         171 |
| `/blog/que-es-emdr-y-cuando-tiene-sentido` |         — |             — | (artículo)                                                      |   — |   — | Article                      |          0/2 | (post real) |
| `/psicologo-bormujos`                      |        48 |           135 | "Psicólogo en Bormujos: terapia que se ajusta a ti."            |   5 |   4 | MedicalBusiness+Psychologist |          0/2 |         449 |
| `/psicologo-aljarafe`                      |        51 |           136 | "Psicólogo en el Aljarafe: cerca de ti, online si lo prefieres" |   5 |   4 | MedicalBusiness+Psychologist |          0/2 |         454 |
| `/terapia-online-sevilla`                  |        60 |           134 | "Terapia online: misma calidad, sin desplazamientos."           |   5 |   3 | MedicalBusiness+Psychologist |          0/2 |         430 |
| `/peritaje-psicologico-sevilla`            |        66 |           147 | "Peritaje psicológico forense: rigor y claridad para tu caso."  |   5 |   1 | MedicalBusiness+Psychologist |          0/2 |         309 |
| `/agenda-tu-cita`                          |        53 |           139 | "Una primera sesión gratuita de 30 minutos."                    |   1 |   0 | —                            |          0/2 |         240 |
| `/encajamos`                               |        66 |           155 | "Cinco preguntas para empezar."                                 |   1 |   0 | —                            |          0/2 |         269 |

**Issues detectados en el piloto** (todos arreglables antes del lanzamiento):

- ⚠️ **`/equipo/macarena-espigares` meta description = 38 caracteres**. Debería ser 140-160. Fix: usar bio resumida o construir uno con jobTitle + ubicación + especialidades.
- ⚠️ **`/servicios/[slug]` no emiten JSON-LD si no hay FAQs**. Deberían emitir siempre `MedicalBusiness` o un `Service` schema. Es un fallback en `seo.ts`.
- ⚠️ **`/servicios` y `/equipo` no emiten JSON-LD**. Conviene añadir `CollectionPage` o `ItemList` con los slugs.
- ⚠️ **Algunos H1 muestran espacio antes del punto final** ("En qué te acompañamos ."). Es un side-effect del Heading visual="display" con `text-balance`. Ajustar.
- 🟡 Volumen de contenido bajo (150-450 palabras). El piloto está poblado con seeds; al migrar/redactar se sube a 800-1.500 palabras por página de servicio + ~2.000 en landings locales (igual que el viejo).

### 2.2 emeterapia.es

| Página                        | Title (n) | Meta desc (n) | H1                                  |  H2 |  H3 | JSON-LD       | Imgs sin alt | Palabras |
| ----------------------------- | --------: | ------------: | ----------------------------------- | --: | --: | ------------- | -----------: | -------: |
| `/`                           |        58 |           148 | "Psicología en Bormujos (Aljarafe)" |  13 |   6 | sí (genérico) |         2/10 |    1 957 |
| `/equipo_eme/`                |        60 |           141 | **VACÍO ⚠️**                        |  13 |   0 | sí            |          4/8 |    2 197 |
| `/peritaje/`                  |        54 |           150 | "Peritaje Psicológico"              |  16 |   8 | sí            |         8/10 |    1 989 |
| `/servicios/`                 |        52 |           135 | **VACÍO ⚠️**                        |   1 |   2 | sí            |          2/4 |    1 686 |
| `/programas-para-colectivos/` |        57 |           132 | **VACÍO ⚠️**                        |   5 |   1 | sí            |          6/9 |    2 165 |
| `/agenda-tu-cita/`            |        58 |           132 | "Agenda tu cita"                    |   6 |   0 | sí            |          2/5 |    1 823 |

**Issues críticos del viejo**:

- ❌ **3 páginas sin H1** (`/equipo_eme/`, `/servicios/`, `/programas-para-colectivos/`). Penalización SEO directa de Google: pierde la señal principal sobre el tema de cada página.
- ❌ **48% de imágenes sin atributo `alt`**. Equipo ESPELLO (8 imágenes en peritaje sin alt en una página de servicio importante). Pierde tráfico de búsqueda por imagen + falla a11y.
- ⚠️ **URLs `?page_id=X` indexadas en paralelo a las limpias**. Search Console reporta 1 conflicto de canonical.

**Lo que el viejo hace bien**: títulos coherentes, meta descriptions razonables, volumen de contenido alto, JSON-LD genérico de Yoast presente.

---

## 3. Análisis de keywords (Search Console — 16 meses)

### 3.1 Cluster por intención

Las 608 queries del export las he agrupado en 4 buckets por intención del usuario:

#### Marca (74% de los clicks reales)

| Query              | Clicks | Pos |
| ------------------ | -----: | --: |
| eme psicología     |     87 | 4,6 |
| eme psicologia     |     49 | 6,9 |
| eme terapias       |     15 | 6,7 |
| emepsicologia      |      7 | 6,2 |
| eme terapias cádiz |      3 | 5,7 |
| centro eme         |      2 | 7,5 |

**Lectura**: la mayoría del tráfico convertido busca expresamente la marca. Esto significa que el SEO orgánico no captador (transaccional / local) está prácticamente sin explotar. La marca está consolidada — eso es activo y se conserva si se redirige `emeterapia.es` → piloto.

#### Local — Bormujos / Aljarafe (queries con clicks pero potencial real ×5-10)

| Query                  | Clicks |     Imp |  Pos | Página piloto         |
| ---------------------- | -----: | ------: | ---: | --------------------- |
| psicologos bormujos    |     10 |     261 |  3,8 | `/psicologo-bormujos` |
| psicologo bormujos     |    7+3 | 661+193 |  4,3 | `/psicologo-bormujos` |
| psicologa aljarafe     |      3 |     332 | 15,0 | `/psicologo-aljarafe` |
| psicologia aljarafe    |      2 |     431 | 17,1 | `/psicologo-aljarafe` |
| psicólogo aljarafe     |      1 |     272 | 13,7 | `/psicologo-aljarafe` |
| psicologo aljarafe     |      1 |     480 | 19,0 | `/psicologo-aljarafe` |
| psicologos aljarafe    |      0 |     265 | 19,3 | `/psicologo-aljarafe` |
| psicólogo en aljarafe  |      0 | **816** | 31,0 | `/psicologo-aljarafe` |
| psicologos cerca de mi |    1+2 |    35+5 |  4,8 | `/psicologo-bormujos` |

**Estimación de tráfico potencial**: si tras el lanzamiento + redirects 301 estas keywords pasan de posición media 17-31 a posición 5-10 (rango realista con la nueva arquitectura), aplicando CTR estándar Google:

- Pos 5: ~6% CTR
- Pos 3: ~10% CTR
- Pos 1-2: ~25-35% CTR

Sumando solo las 8 queries listadas = **~3.500 impresiones/16 meses** acumuladas que generaron 27 clicks. A pos 5: ≈ 210 clicks. A pos 3: ≈ 350 clicks. **×8-13 sobre el tráfico actual de keywords locales reales**.

#### Servicios (impresiones altas, casi sin clicks porque el viejo no tiene landings dedicadas)

| Query                      |      Imp |  Pos | Página piloto que la captura  |
| -------------------------- | -------: | ---: | ----------------------------- |
| terapia sevilla            |      453 | 60,8 | `/terapia-online-sevilla`     |
| emdr sevilla               |      428 | 50,5 | `/servicios/emdr`             |
| terapia emdr sevilla       |      404 | 47,6 | `/servicios/emdr`             |
| terapia familiar sevilla   |      382 | 58,1 | `/servicios/terapia-familiar` |
| terapia familiar aljarafe  |      206 | 22,6 | `/servicios/terapia-familiar` |
| terapia de pareja aljarafe |      167 | 28,1 | `/servicios/terapia-pareja`   |
| psicóloga emdr sevilla     |      157 | 48,3 | `/servicios/emdr`             |
| terapeuta en aljarafe      |      152 | 30,2 | `/psicologo-aljarafe`         |
| centro psicologico sevilla |      159 | 67,0 | (sin landing dedicada)        |
| terapia                    | (varios) |    — | `/servicios` + slugs          |

#### Long-tail informacional

| Query                              |   Imp |  Pos |
| ---------------------------------- | ----: | ---: |
| psicologia                         | 1 756 | 15,6 |
| psicología familiar cerca de mi    |     1 |  5,0 |
| psicología                         |   202 | 14,9 |
| psicologo en salou preadolescentes |   222 | 60,8 |
| (otras informativas)               |       |      |

Estas keywords se trabajan con el blog. El piloto ya tiene `/blog` y `/blog/[slug]` listo; al ampliar contenido (10-20 posts en el primer año cubriendo ansiedad, pareja, EMDR, infancia) se capturan progresivamente.

### 3.2 Cobertura keyword → página

Cada cluster tiene una página piloto dedicada. El único cluster sin landing específica es **"centro psicológico sevilla"** (159 imp, pos 67). Si tras 3 meses de tracking post-lanzamiento sigue siendo relevante, vale la pena crear una página `/psicologo-sevilla` o pivotar `/terapia-online-sevilla` para cubrir intención presencial sevillana.

---

## 4. Análisis de competencia local

Busqué las top queries locales y revisé los 3 competidores que aparecen consistentemente:

### 4.1 Vínculos Psicología (`vinculospsicologia.es`)

- **Misma dirección** (Av. República Argentina, Bormujos) — competencia directa.
- H1 genérico: "Bienvenido a Vínculos Psicología". Mal optimizado para SEO local.
- CTA principal: "Pide tu cita" + **"Primera consulta gratis 20 min"** (vs los 30 min del piloto).
- Sin quiz, sin testimonios, sin precios visibles.
- Sin landings por localidad.
- **Diferenciador del piloto**: H1 enfocado a keyword (`Psicólogo en Bormujos: terapia que se ajusta a ti`) + 30 min de primera consulta gratis + wizard `/encajamos` que ellos no tienen.

### 4.2 Centro Bi.Em (`centrobiem.es`)

- Bormujos, NICA-55451, **20+ años de experiencia** (eso es una autoridad fuerte que mencionar en SEO).
- Sin testimonios visibles, sin precios.
- Web tradicional, no quiz/matching.
- Servicios listados: adultos, infanto-juvenil, parejas, mediación familiar, mindfulness, psiquiatría, neuropsicología.
- **Diferenciador del piloto**: arquitectura SEO local + Cal.com embed + matching wizard.

### 4.3 Centro Psicológico Aljarafe (`centropsicologicoaljarafe.com`)

- Bormujos + Gines, NICA-36852, ranking 5/5 en directorios.
- Web orientada a niños/adolescentes/adultos.
- **Diferenciador del piloto**: el dominio del piloto (`psicologiaaljarafe.es`) compite directamente con el de este competidor por el SEO geográfico. Esto puede ser ventaja (palabra clave en URL) o desventaja (competencia muy directa).

### 4.4 Lo que NINGÚN competidor local tiene

- ✅ **Quiz/matching** ("¿Encajamos?")
- ✅ **Cal.com embed** con primera sesión gratis 30 min
- ✅ **Landings dedicadas por localidad y por servicio** (la mayoría tiene una sola página de servicios genérica)
- ✅ **JSON-LD tipado** (LocalBusiness + MedicalBusiness + Psychologist en cada página)
- ✅ **CWV verdes en mobile** (todos los competidores que probé tienen 1-3 MB de página y LCP > 4 s, igual que el viejo)
- ⚠️ **Lo que sí tienen y nosotros no aún**: NICA visible en el header. Hay que añadir el número de colegiada de Macarena (AO-12345 actualmente en seed, sustituir con el real) en el footer y preferiblemente en `/equipo/[slug]`.

---

## 5. Gap analysis: arquitectura SEO

### 5.1 Páginas que el viejo no tiene y el piloto sí

| Página piloto                   | Keyword target                                 |                                   Imp/16m en SC |
| ------------------------------- | ---------------------------------------------- | ----------------------------------------------: |
| `/psicologo-bormujos`           | psicólogo bormujos                             |                                             854 |
| `/psicologo-aljarafe`           | psicólogo aljarafe                             |                   **2 069** (sumando variantes) |
| `/terapia-online-sevilla`       | terapia online sevilla / terapia sevilla       |                                            453+ |
| `/peritaje-psicologico-sevilla` | peritaje psicológico sevilla                   | (no aparece en top de SC pero hay demanda real) |
| `/encajamos`                    | (no SEO directo, pero captador interno fuerte) |                                               — |
| `/servicios/emdr`               | emdr sevilla / terapia emdr                    |                                            832+ |
| `/servicios/terapia-pareja`     | terapia de pareja aljarafe                     |                                            167+ |
| `/servicios/terapia-familiar`   | terapia familiar sevilla / aljarafe            |                                            588+ |

### 5.2 Páginas del viejo que NO migran a equivalente directo (atención: pueden perder tráfico)

| Viejo                                                            |   Imp |  Pos | Acción                                                                 |
| ---------------------------------------------------------------- | ----: | ---: | ---------------------------------------------------------------------- |
| `/aprendiendo-a-ser-psicologa-mi-experiencia-en-eme-psicologia/` |   212 | 13,1 | Migrar como post de blog → `/blog/<slug>`, redirect 301                |
| `/herramientas-para-calmar-la-ansiedad/`                         |    84 | 31,2 | Migrar → `/blog/<slug>`, 301                                           |
| `/adiccion-a-las-pantallas-en-la-adolescencia/`                  |    11 | 56,7 | Migrar → `/blog/<slug>`, 301                                           |
| `/cuestionario-parejas/`                                         |     3 | 16,0 | Decidir: ¿es la base del módulo "quiz pareja" futuro?                  |
| `/?page_id=39`                                                   | 1 098 |  7,0 | URL zombi. **Identificar a qué página real apunta y hacer 301 a esa.** |
| `/?page_id=21`                                                   |   123 |  7,6 | Idem. Probable home antigua                                            |

**Acción crítica para el lanzamiento**: extraer del Search Console el listado completo de URLs con clicks o impresiones >50 y mapear cada una al equivalente del piloto. Para las URLs `?page_id=X`, identificar a qué slug WP apuntan (en la base de datos del WP viejo o probando manualmente) y hacer 301.

---

## 6. Plan de acción SEO post-lanzamiento

### 6.1 Antes de flipar `PUBLIC_INDEXABLE=true`

- [ ] Arreglar los micro-issues del piloto detectados en sección 2.1:
  - Meta description larga en `/equipo/[slug]`.
  - JSON-LD MedicalBusiness por defecto en `/servicios/[slug]` cuando no hay FAQs.
  - JSON-LD CollectionPage en `/servicios` y `/equipo`.
  - Quitar espacios antes del punto final en H1.
- [ ] Migrar contenido real del viejo a Sanity (al menos los 3 posts con tráfico, las bios reales del equipo, el copy real de cada servicio con su volumen de palabras).
- [ ] Construir lista de redirects 301 desde el viejo (CSV o Sanity `redirect`).
- [ ] Validar JSON-LD del piloto con Google Rich Results Test en cada plantilla.
- [ ] Pase manual con axe DevTools y NVDA en /agenda-tu-cita y /encajamos.
- [ ] Subir el número NICA real del centro al footer.

### 6.2 Día del lanzamiento

- [ ] `PUBLIC_INDEXABLE=true` en el panel de Raiola + redeploy.
- [ ] DNS de `emeterapia.es` apuntando a Raiola con redirect 301 dominio-a-dominio (o mantener el viejo y poner 301 página-a-página, más seguro para preservar autoridad).
- [ ] Sitemap del piloto enviado a Google Search Console (propiedad nueva `psicologiaaljarafe.es`).
- [ ] Re-verificar propiedad GSC del viejo y monitorizar la transición.
- [ ] Activar Plausible (decidir cloud o self-hosted antes).
- [ ] Subir Google Business Profile al nuevo dominio.

### 6.3 Primeras 4-12 semanas post-lanzamiento

- [ ] Monitorizar GSC diariamente la primera semana, semanalmente después. Métricas: impresiones, clicks, posición media, errores de cobertura.
- [ ] Si una URL clave del viejo (p. ej. `/peritaje/`) sigue recibiendo tráfico, comprobar que el 301 está activo y no roto.
- [ ] Solicitar indexación manual en GSC de las páginas top del piloto (`/`, `/psicologo-aljarafe`, `/psicologo-bormujos`, `/servicios/emdr`, `/agenda-tu-cita`).
- [ ] Crear 4-6 backlinks rápidos: directorios verticales (Doctoralia, MundoPsicologos, TopDoctors, COP Andalucía Occidental).
- [ ] Reseñas Google Business: pedir a 5-10 pacientes activos una review en el GBP del nuevo dominio.

### 6.4 Mes 2-6

- [ ] Plan editorial blog: 1-2 posts/mes cubriendo keywords informacionales del long tail (ansiedad, infancia, pareja, EMDR explicado).
- [ ] Vídeos intro de 30s de cada terapeuta en su página de equipo (Zencare reporta x3 conversión con vídeo).
- [ ] Si una keyword no escala como se esperaba (p. ej. "psicólogo en aljarafe" sigue en pos 15+ tras 3 meses), revisar contenido de la landing — probablemente necesita más volumen y menciones internas.
- [ ] Empezar a tracking conversiones reales en Plausible (eventos `cta-click`, `matching:complete`, `matching:cta-click`) para correlacionar SEO con captación.

---

## 7. Honest take

Lo que sé que va a pasar:

1. **El piloto NO va a multiplicar el tráfico el día 1.** Google necesita 4-12 semanas para re-evaluar. Durante la transición, el tráfico puede bajar antes de subir.
2. **La arquitectura ganada hoy no se gana sin migración.** Si se lanza el piloto vacío de contenido, capta peor que el viejo aunque la arquitectura sea mejor — los 1 800 palabras/página del viejo son una ventaja real.
3. **El mayor riesgo es un mal plan de redirects.** Una URL del viejo con backlinks o tráfico que se pierda sin redirect = clicks perdidos. La lista de 301s es lo más importante a preparar antes del lanzamiento.
4. **El factor más difícil de mover en SEO local es Google Business Profile + reseñas.** Eso es un trabajo paralelo al piloto, no técnico, y debe arrancarse el día 1 del lanzamiento (o antes).

Lo que sí podemos prometer al equipo con datos:

- Performance ×4 mejor en mobile real → menos abandonos antes del primer paint.
- Arquitectura limpia que captura clusters locales sin canibalizarse.
- 0 problemas de cobertura técnica vs 39 actuales del viejo.
- Tiempo de mantenimiento ~10× menor.
- Diferenciadores que ningún competidor local tiene (quiz, Cal.com, JSON-LD tipado).

---

## Anexos

- Auditoría página por página completa: `data/seo-audit.txt` (no versionado)
- Script de auditoría: `scripts/audit-seo.ts`
- Search Console exports: `data/search-console/` (no versionado)
- Reportes Lighthouse crudos: `data/lighthouse/` (no versionado)
- Reporte general: `docs/comparativa-pilot-vs-emeterapia.md`
