# Wizard `/encajamos` — árbol de decisión y plan de wiring

**Última revisión**: 2026-05-04
**Archivo de la lógica**: `src/components/ai/matching-logic.ts`
**Componente UI**: `src/components/ai/MatchingWizard.tsx`

---

## 1. Árbol de decisión actual

El wizard pregunta 5 cosas (3 obligatorias, 2 opcionales) y devuelve **un servicio + un terapeuta**, NUNCA un diagnóstico. La lógica es 100% determinista, sin LLM.

### 1.1 Inputs

| Paso | Pregunta                   | Tipo          | Valores                                                                           |
| ---- | -------------------------- | ------------- | --------------------------------------------------------------------------------- |
| 1    | ¿Qué te gustaría trabajar? | Multi-select  | autoestima, ansiedad, pareja, familia, infancia, duelo, trauma, crecimiento, otro |
| 2    | ¿Quién va a venir?         | Single-select | yo, pareja, familia, menor                                                        |
| 3    | ¿Has hecho terapia antes?  | Single-select | sí, no                                                                            |
| 4    | ¿Presencial u online?      | Single-select | presencial, online, indiferente                                                   |
| 5    | Preferencias opcionales    | Multi-select  | género del/la profesional + texto libre                                           |

### 1.2 Routing — quién gana

```
serviceFromWho(who):
  pareja  → terapia-pareja
  familia → terapia-familiar
  menor   → terapia-infantojuvenil
  yo      → null  (cae a serviceFromAreas)

serviceFromAreas(areas):  ← solo si who=yo
  trauma  → emdr           (prioridad 1)
  pareja  → terapia-pareja (prioridad 2)
  familia → terapia-familiar (prioridad 3)
  infancia → terapia-infantojuvenil (prioridad 4)
  cualquier otro → terapia-individual (default)
```

**Regla clave**: `who` siempre gana sobre `areas`. Si alguien marca "ansiedad" pero viene con su pareja, se va a `terapia-pareja`.

### 1.3 Pick therapist

```
pickTherapist(serviceSlug, therapists):
  1. Encuentra el primer terapeuta cuya `specialtySlugs` incluye serviceSlug.
  2. Si nadie lo lista, devuelve el primero del catálogo (fallback ordenado).
```

Hoy las especialidades reales (post-migración):

- **Macarena**: terapia-individual, terapia-pareja, emdr, peritaje-psicologico; recibe
  también terapia-familiar y terapia-infantojuvenil (por fallback, ver `STATUS.md`)
- **Iván**: terapia-individual, supervision-mentorizacion
- **Virginia**: terapia-individual, terapia-pareja, emdr

Resultado típico:

- Wizard "ansiedad + yo" → terapia-individual → **Macarena**
- Wizard "trauma + yo" → emdr → **Macarena**
- Wizard "pareja" → terapia-pareja → **Macarena** (Virginia es 2ª opción)
- Wizard "menor" → terapia-infantojuvenil → **Macarena**
- Wizard "familia" → terapia-familiar → **Macarena**

### 1.4 Crisis safety

Antes de ejecutar el routing, `detectCrisis(notes)` busca en el campo libre keywords ES de suicidio/autolesión. Si match, sale del wizard y muestra `<CrisisCard>` con 024 + 112. Lista actual en `matching-types.ts > CRISIS_KEYWORDS`. Macarena debería revisar y ampliar.

### 1.5 Output

`<ResultCard>` muestra:

- **Heading**: "{Terapeuta} suele acompañar bien lo que nos cuentas."
- **Reasoning**: 1 línea derivada de las respuestas, sin diagnóstico ("Vienes con tu pareja: lo trabajamos en terapia de pareja").
- **CTA primario**: "Reservar primera sesión" → Cal.com público.
- **CTA secundario**: "Ver más sobre {servicio}" → `/servicios/{slug}`.
- **Disclaimer permanente**: "No es ni pretende ser un diagnóstico."

---

## 2. Mejoras propuestas (pendientes de tu OK)

### 2.1 Más preguntas de contexto

Las 5 actuales son suficientes para el routing, pero te interesa enriquecer la información que llega al terapeuta. Propongo añadir 2 preguntas opcionales **al final del wizard** (no afectan al routing, solo al email):

**Pregunta nueva A — Contexto del momento**:

- Multi-select chips: trabajo · estudios · familia · pareja · salud · otro
- Por qué: distingue si la ansiedad/trabajo es laboral, si el duelo es familiar, etc. No cambia el matching pero da pista al terapeuta.

**Pregunta nueva B — Urgencia subjetiva**:

- Single-select: "Es urgente, ya" · "Esta semana" · "Estoy explorando"
- Por qué: ayuda a Macarena a priorizar respuesta. La gente que dice "es urgente" merece llamada en 24h, la que "explora" no.

**Pregunta nueva C — Acompañamiento previo**:

- Si en el paso 3 dijo "Sí, he hecho terapia antes", añadir un sub-campo: "¿Cómo te fue?" con opciones (mejoró mucho · ayudó algo · poco · prefiero no decirlo).

Con esto el wizard pasa de 5 a 7-8 pasos. Sigue siendo razonable.

### 2.2 Wiring backend para que el terapeuta contacte

**Problema actual**: cuando el usuario completa el wizard y hace click "Reservar primera sesión", se va a Cal.com. Cal.com avisa al terapeuta de la reserva, pero NO le pasa las respuestas del wizard. Llega a la sesión sin contexto.

**Propuesta**: nuevo botón **"Que me llamen / escriban antes"** que sí envía las respuestas a Macarena por email.

#### Arquitectura

Static site (Raiola) → form POST → **Cloudflare Worker** → Resend API → email

```
[Wizard React]
   │  user clicks "Que me llamen"
   ▼
[fetch POST] https://eme-forms.<your-cf>.workers.dev/wizard
   │
   ▼
[CF Worker]
   ├─ Validate body (Zod)
   ├─ Detect crisis keywords (server-side too, redundancia)
   ├─ Rate-limit por IP (Cloudflare KV)
   ├─ Resend.send → hola@emeterapia.es + cc al terapeuta
   └─ Return 200 ok
   ▼
[Wizard]
   muestra "Te llamamos en 24h. Si quieres, también puedes reservar tú aquí."
```

#### Email template (draft)

```
De: EME Web <noreply@emeterapia.es>
Para: hola@emeterapia.es
CC: <email del terapeuta matched, si lo tienes en Sanity>
Asunto: Nuevo lead matching — {{terapeuta_recomendada}}

Alguien ha completado el wizard "¿Encajamos?" y pide que le contactemos:

· Áreas: {{areas joined}}
· Quien viene: {{who}}
· Terapia previa: {{prior}}
· Formato preferido: {{format}}
· Contexto: {{context}}        ← (pregunta nueva A)
· Urgencia: {{urgency}}        ← (pregunta nueva B)
· Preferencia profesional: {{gender}}
· Notas (libre): {{notes}}     ← redactar para PII si hace falta

→ Recomendación generada: {{servicio}} con {{terapeuta}}
→ {{cta-link a Cal.com pre-rellenado con servicio}}

Llamar/escribir en 24h. Si urgencia=ya, en menos.
```

#### Coste

- Cloudflare Worker free tier: 100k req/día. Sobra muchísimo.
- Resend free tier: 3 000 emails/mes (100/día). Sobra.
- Total: 0 €/mes hasta volúmenes muy altos.

#### Implementación (cuando quieras arrancar)

1. `eme-forms-worker/` repo separado o subdirectorio. Crear Worker con `wrangler init`.
2. Endpoint `POST /wizard` con body Zod-validated.
3. Llamar a Resend con `RESEND_API_KEY` (secret en Cloudflare).
4. Cloudflare KV para rate limit por IP (max 5/hora).
5. Front: añadir botón en `<ResultCard>` que `fetch()` al worker.

Tiempo estimado: 1-2h para tener Worker + form funcionando end-to-end.

### 2.3 Ramas opcionales que no he mencionado pero quizás te interesen

- **Soporte parental** (cuando viene un menor): añadir 1 pregunta sobre edad del menor para que Macarena sepa si es niño/adolescente.
- **Si el matching falla** (ningún terapeuta especializado): mostrar "Te ponemos en contacto con Macarena directamente como directora del centro" en lugar de fallback al primer terapeuta del catálogo.
- **Multi-idioma**: si en preferencias marca inglés, filtrar terapeutas que tienen `en` en languages. Hoy no se filtra por idioma.

---

## 3. Pregunta para ti

Para decidir el siguiente paso, dime cuál de estos:

- **A. Solo añadir preguntas de contexto (laboral, urgencia)** → sin Worker. Las respuestas se quedan client-side y el botón actual sigue mandando a Cal.com como hoy. Coste: ~30min, sin backend.
- **B. Preguntas de contexto + Worker + email a Macarena** → el flujo completo. Coste: ~2h, requiere abrir cuenta Cloudflare y darme la API key de Resend.
- **C. Solo Worker + email** sin tocar las preguntas → el wizard manda lo que ya hay a Macarena. Coste: ~1h.

Mi recomendación: **B**. El wizard sin email atrás se queda a medias — no aprovechamos los datos que recoge.
