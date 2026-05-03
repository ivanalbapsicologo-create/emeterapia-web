/* eslint-disable no-console */
/**
 * Seed de Sanity con contenido demo para enseñar las plantillas al equipo
 * antes de la migración real.
 *
 * Características:
 *   - Idempotente: usa `createOrReplace` con `_id` deterministas. Se puede
 *     correr N veces sin generar duplicados.
 *   - Independiente del repo: solo requiere `SANITY_WRITE_TOKEN` en `.env.local`
 *     o como variable de entorno al lanzarlo.
 *   - Trazable: imprime un resumen al terminar para validar lo que se subió.
 *
 * Uso:
 *   1. En sanity.io/manage → API → Tokens → crear uno con permiso `Editor`.
 *   2. `SANITY_WRITE_TOKEN=<token> pnpm seed:sanity`
 *      (o exportar la variable y correr `pnpm seed:sanity`)
 *   3. Para borrar el seed: `pnpm seed:sanity --purge`
 *
 * El contenido de aquí es **placeholder** coherente con la marca, no
 * texto definitivo. Sustituir cuando llegue el contenido real de Iván.
 */

import { createClient } from '@sanity/client';
import { config as loadEnv } from 'dotenv';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

// Cargar .env.local manualmente (estamos fuera del runtime de Astro).
const __dirname = path.dirname(fileURLToPath(import.meta.url));
loadEnv({ path: path.resolve(__dirname, '..', '.env.local') });

const projectId = process.env.PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.PUBLIC_SANITY_DATASET ?? 'production';
const apiVersion = process.env.PUBLIC_SANITY_API_VERSION ?? '2024-10-01';
const token = process.env.SANITY_WRITE_TOKEN;

if (!projectId) {
  console.error('✖ Falta PUBLIC_SANITY_PROJECT_ID en .env.local');
  process.exit(1);
}
if (!token) {
  console.error(
    '✖ Falta SANITY_WRITE_TOKEN. Crea uno en sanity.io/manage → API → Tokens (permiso Editor) y ejecuta:',
  );
  console.error('  SANITY_WRITE_TOKEN=<token> pnpm seed:sanity');
  process.exit(1);
}

const client = createClient({
  projectId,
  dataset,
  apiVersion,
  token,
  useCdn: false,
});

// Helpers -------------------------------------------------------------------

function key(prefix: string, slug: string) {
  return `${prefix}-${slug}`;
}

function blockKey(i: number) {
  return `bk-${i.toString().padStart(3, '0')}`;
}

interface PortableTextSpan {
  _type: 'span';
  _key: string;
  text: string;
  marks?: string[];
}

interface PortableTextBlock {
  _type: 'block';
  _key: string;
  style: 'normal' | 'h2' | 'h3' | 'blockquote';
  children: PortableTextSpan[];
  markDefs: never[];
  level?: number;
  listItem?: 'bullet' | 'number';
}

function p(text: string, style: PortableTextBlock['style'] = 'normal'): PortableTextBlock {
  return {
    _type: 'block',
    _key: blockKey(Math.floor(Math.random() * 100000)),
    style,
    markDefs: [],
    children: [{ _type: 'span', _key: blockKey(0), text }],
  };
}

// Documentos ----------------------------------------------------------------

const settingsDoc = {
  _id: 'settings-singleton',
  _type: 'settings',
  siteName: 'EME Psicología',
  tagline: 'Psicología que se ajusta a ti.',
  nap: {
    street: 'Av. República Argentina, Edificio Domocenter',
    city: 'Bormujos',
    region: 'Sevilla',
    postalCode: '41930',
    country: 'ES',
    phone: '+34 600 000 000',
    phoneE164: '+34600000000',
    email: 'hola@emeterapia.es',
  },
  social: {
    instagram: 'https://instagram.com/eme.psicologia',
  },
  universities: [
    'VIU',
    'Universidad de Huelva',
    'Universidad de Cádiz',
    'UNIR',
    'Universidad Europea',
  ],
  footerText: [
    p(
      'EME Psicología es un proyecto liderado por Macarena Espigares, psicóloga sanitaria colegiada. Las sesiones se imparten en consulta presencial en Bormujos (Aljarafe) y por videollamada en toda España.',
    ),
  ],
};

const services = [
  {
    slug: 'terapia-individual',
    title: 'Terapia individual',
    lead: 'Espacio personal, confidencial y a tu ritmo. Trabajamos lo que necesites: ansiedad, autoestima, duelo, transiciones vitales o crecimiento personal.',
    body: [
      p(
        'La terapia individual es un proceso de acompañamiento que se adapta a tu situación concreta. No hay un único camino: combinamos cognitivo-conductual, sistémico, EMDR o perspectiva humanista según lo que tu proceso pida.',
      ),
      p('¿Cuándo viene bien?', 'h2'),
      p(
        'Cuando algo te pesa más de lo que crees que debería: una ansiedad que no se va, un duelo, un cambio vital grande, dificultades de pareja o familia, o simplemente la sensación de no estar donde quieres estar.',
      ),
      p('¿Cómo trabajamos?', 'h2'),
      p(
        'La primera sesión es gratuita y dura 30 minutos. Te explicamos cómo funcionamos, escuchamos lo que necesitas y decidimos juntos si encajamos. Si seguimos, las sesiones siguientes son de 50 minutos, semanales o quincenales según el caso.',
      ),
    ],
    order: 1,
    cta: { label: 'Pedir cita ahora', href: '/agenda-tu-cita' },
  },
  {
    slug: 'terapia-pareja',
    title: 'Terapia de pareja',
    lead: 'Para parejas que se quieren y quieren entenderse mejor. Trabajamos comunicación, conflicto, intimidad y ciclos vitales con un enfoque sistémico.',
    body: [
      p(
        'La terapia de pareja no busca culpables. Busca patrones: qué hace que la misma discusión se repita, qué deja de decirse, qué necesita cada persona y cómo se está pidiendo (o no se está pidiendo).',
      ),
      p(
        'Sesiones conjuntas de 60-75 minutos. En algunos procesos incluimos sesiones individuales puntuales si ayuda al avance común.',
      ),
    ],
    order: 2,
    cta: { label: 'Pedir cita ahora', href: '/agenda-tu-cita' },
  },
  {
    slug: 'terapia-familiar',
    title: 'Terapia familiar',
    lead: 'Para familias que necesitan reorganizar sus formas de relacionarse. Útil en separaciones, adolescencias difíciles, duelos o conflictos crónicos.',
    body: [
      p(
        'Trabajamos con sistemas: la familia es más que la suma de sus miembros. Las sesiones incluyen a los miembros relevantes para el proceso (no siempre todos a la vez).',
      ),
    ],
    order: 3,
    cta: { label: 'Pedir cita ahora', href: '/agenda-tu-cita' },
  },
  {
    slug: 'terapia-infantojuvenil',
    title: 'Terapia infantojuvenil',
    lead: 'Acompañamiento a niños, niñas y adolescentes con un enfoque que respeta su tiempo y su forma de comunicarse. Coordinación con familia y centro educativo.',
    body: [
      p(
        'La terapia infantojuvenil incluye juego terapéutico, técnicas adaptadas a la edad y comunicación regular con la familia. Si es útil, coordinamos con el equipo educativo.',
      ),
    ],
    order: 4,
    cta: { label: 'Pedir cita ahora', href: '/agenda-tu-cita' },
  },
  {
    slug: 'emdr',
    title: 'EMDR',
    lead: 'Eye Movement Desensitization and Reprocessing. Abordaje específico para trauma, recuerdos perturbadores y estrés postraumático.',
    body: [
      p(
        'EMDR es una técnica validada por la OMS para el procesamiento de recuerdos traumáticos. La estimulación bilateral (movimientos oculares, tactos alternantes o sonidos) ayuda al cerebro a reprocesar experiencias que quedaron "atascadas".',
      ),
      p(
        'No siempre se trabajan grandes traumas: a veces son experiencias cotidianas que dejaron una huella desproporcionada.',
      ),
    ],
    order: 5,
    cta: { label: 'Pedir cita ahora', href: '/agenda-tu-cita' },
  },
  {
    slug: 'peritaje-psicologico',
    title: 'Peritaje psicológico forense',
    lead: 'Informes periciales para procesos judiciales: custodia, idoneidad parental, incapacidad, daño psicológico, mobbing o acoso.',
    body: [
      p(
        'Realizamos informes psicológicos forenses con metodología rigurosa, comparecencia en sala si procede y coordinación con tu equipo legal.',
      ),
      p(
        'Cada informe se construye sobre evaluación clínica + tests estandarizados + análisis documental. Los plazos varían según el caso (típicamente 3-6 semanas).',
      ),
    ],
    order: 6,
    cta: { label: 'Solicitar peritaje', href: '/agenda-tu-cita' },
  },
  {
    slug: 'programas-colectivos',
    title: 'Programas para colectivos',
    lead: 'Talleres y programas grupales para empresas, centros educativos y asociaciones sobre gestión emocional, prevención y bienestar.',
    body: [
      p(
        'Diseñamos programas a medida según la necesidad del colectivo: gestión del estrés laboral, prevención del burnout, comunicación familiar, educación emocional en aulas, etc.',
      ),
      p(
        'Cada programa incluye sesión de detección de necesidades, plan personalizado, ejecución y devolución con recomendaciones.',
      ),
    ],
    order: 7,
    cta: { label: 'Solicitar información', href: '/agenda-tu-cita' },
  },
  {
    slug: 'supervision-mentorizacion',
    title: 'Supervisión y mentorización',
    lead: 'Acompañamiento profesional a psicólogas/os en formación o en transición a consulta privada. Sesiones individuales o en grupo reducido.',
    body: [
      p(
        'Espacio de supervisión clínica para profesionales que buscan revisar casos, integrar enfoques o resolver bloqueos en su práctica.',
      ),
      p(
        'También mentorización para quien está dando los primeros pasos en consulta privada: estructura de sesión, encuadre, ética profesional, gestión emocional del rol.',
      ),
    ],
    order: 8,
    cta: { label: 'Pedir información', href: '/agenda-tu-cita' },
  },
];

// Equipo. Los nombres de pila son los reales que indicó Iván
// (Macarena, Loli, Iván, Virginia). Apellidos, titulación, formación y
// número colegiado son placeholders coherentes — Iván los sustituye en
// /studio cuando los tenga.
const therapists = [
  {
    slug: 'macarena-espigares',
    name: 'Macarena Espigares',
    jobTitle: 'Psicóloga sanitaria · Directora de EME',
    licenseNumber: 'AO-12345',
    languages: ['es', 'en'],
    bio: [
      p(
        'Macarena fundó EME Psicología en 2014. Su práctica integra el enfoque cognitivo-conductual con perspectiva sistémica y formación EMDR.',
      ),
      p(
        'Ha trabajado durante más de 10 años en consulta privada, formando además a profesionales en supervisión clínica y peritaje psicológico forense.',
      ),
    ],
    specialtySlugs: ['terapia-individual', 'terapia-pareja', 'emdr', 'peritaje-psicologico'],
    formation: [
      { institution: 'Universidad de Sevilla', degree: 'Grado en Psicología', year: 2010 },
      {
        institution: 'Universidad de Sevilla',
        degree: 'Máster en Psicología General Sanitaria',
        year: 2013,
      },
      {
        institution: 'Asociación Española EMDR',
        degree: 'Formación EMDR Nivel I y II',
        year: 2016,
      },
    ],
    order: 1,
  },
  {
    slug: 'loli',
    name: 'Loli',
    jobTitle: 'Psicóloga sanitaria · Familia e infanto-juvenil',
    licenseNumber: 'AO-00000',
    languages: ['es'],
    bio: [
      p(
        'Loli acompaña procesos familiares e infanto-juveniles en EME. Trabaja con familias que necesitan reorganizar la forma en que se relacionan, especialmente en separaciones, adolescencias difíciles o duelos.',
      ),
      p(
        'Coordina con centros educativos y otros profesionales cuando es útil para el proceso del menor.',
      ),
    ],
    specialtySlugs: ['terapia-familiar', 'terapia-infantojuvenil'],
    formation: [
      { institution: 'Universidad de Sevilla', degree: 'Grado en Psicología' },
      {
        institution: 'Universidad de Sevilla',
        degree: 'Máster en Psicología General Sanitaria',
      },
    ],
    order: 2,
  },
  {
    slug: 'ivan-alba',
    name: 'Iván Alba',
    jobTitle: 'Psicólogo sanitario · Adultos y crecimiento',
    licenseNumber: 'AO-00000',
    languages: ['es', 'en'],
    bio: [
      p(
        'Iván trabaja con adultos en procesos de ansiedad, autoestima, transiciones vitales y crecimiento personal. Su enfoque combina cognitivo-conductual con elementos humanistas.',
      ),
      p('También supervisa a profesionales en formación y colabora en programas de mentorización.'),
    ],
    specialtySlugs: ['terapia-individual', 'supervision-mentorizacion'],
    formation: [
      { institution: 'Universidad de Sevilla', degree: 'Grado en Psicología' },
      {
        institution: 'Universidad Internacional de Valencia',
        degree: 'Máster en Psicología General Sanitaria',
      },
    ],
    order: 3,
  },
  {
    slug: 'virginia',
    name: 'Virginia',
    jobTitle: 'Psicóloga sanitaria · Pareja y EMDR',
    licenseNumber: 'AO-00000',
    languages: ['es'],
    bio: [
      p(
        'Virginia acompaña procesos individuales y de pareja con perspectiva sistémica. Está formada en EMDR y trabaja también situaciones de duelo y trauma.',
      ),
      p(
        'Su forma de trabajar parte de escuchar primero qué necesita la persona, antes de proponer un plan.',
      ),
    ],
    specialtySlugs: ['terapia-individual', 'terapia-pareja', 'emdr'],
    formation: [
      { institution: 'Universidad de Sevilla', degree: 'Grado en Psicología' },
      {
        institution: 'Universidad de Huelva',
        degree: 'Máster en Psicología General Sanitaria',
      },
      {
        institution: 'Asociación Española EMDR',
        degree: 'Formación EMDR Nivel I',
      },
    ],
    order: 4,
  },
];

const faqs = [
  {
    slug: 'cuanto-dura-sesion',
    question: '¿Cuánto dura una sesión?',
    answer: [
      p(
        'Las sesiones individuales son de 50 minutos. Las de pareja o familia, de 60 a 75 minutos. La primera consulta gratuita es de 30 minutos.',
      ),
    ],
    category: 'general',
    order: 1,
  },
  {
    slug: 'precios',
    question: '¿Cuánto cuesta una sesión?',
    answer: [
      p(
        'La primera sesión es gratuita. A partir de ahí, las tarifas se acuerdan en esa primera consulta en función del tipo de proceso (individual, pareja, familiar, peritaje). Sin paquetes obligatorios.',
      ),
    ],
    category: 'pago',
    order: 2,
  },
  {
    slug: 'sesiones-online',
    question: '¿Las sesiones online son igual de efectivas?',
    answer: [
      p(
        'Sí. La evidencia muestra que la terapia online tiene resultados equivalentes a la presencial en la mayoría de procesos. Solo recomendamos presencial cuando el motivo de consulta lo pide explícitamente (por ejemplo, EMDR en fases iniciales).',
      ),
    ],
    category: 'online',
    order: 3,
  },
  {
    slug: 'pago-online',
    question: '¿Cómo se pagan las sesiones online?',
    answer: [
      p(
        'Por transferencia o Bizum tras cada sesión. Te enviamos factura si la necesitas para mutua o IRPF.',
      ),
    ],
    category: 'online',
    order: 4,
  },
  {
    slug: 'pareja-conflicto',
    question: '¿Y si mi pareja no quiere venir?',
    answer: [
      p(
        'Puedes empezar tú sola/o. La terapia individual con foco en pareja también es válida y, en muchos casos, abre la puerta a que tu pareja se anime más adelante.',
      ),
    ],
    category: 'pareja',
    order: 5,
  },
  {
    slug: 'peritaje-plazo',
    question: '¿Cuánto tarda un informe pericial?',
    answer: [
      p(
        'Entre 3 y 6 semanas desde la primera entrevista, dependiendo de la complejidad del caso y los tests aplicados. Los plazos se acuerdan al inicio.',
      ),
    ],
    category: 'peritaje',
    order: 6,
  },
];

const post = {
  slug: 'que-es-emdr-y-cuando-tiene-sentido',
  title: '¿Qué es EMDR y cuándo tiene sentido?',
  lead: 'EMDR es una técnica concreta dentro del trabajo psicológico. No es una panacea ni el "atajo" del que se habla en redes. Te contamos para qué sí, y para qué no.',
  body: [
    p(
      'EMDR (Eye Movement Desensitization and Reprocessing) lleva décadas validándose como abordaje específico para trauma. La OMS lo recomienda como tratamiento de elección para el TEPT.',
    ),
    p('¿Para qué sí?', 'h2'),
    p(
      'Recuerdos que siguen "vivos" emocionalmente aunque hayan pasado años. Reacciones desproporcionadas a situaciones cotidianas. Bloqueos asociados a una experiencia concreta.',
    ),
    p('¿Para qué no?', 'h2'),
    p(
      'No sustituye al trabajo de fondo en ansiedad generalizada, depresión crónica o procesos de pareja. Tampoco es la primera elección si la persona aún está en un entorno traumatizante activo.',
    ),
    p('Si crees que te puede encajar, podemos valorarlo en la primera consulta gratuita.'),
  ],
  category: 'emdr',
  authorSlug: 'macarena-espigares',
  datePublished: '2026-04-15T09:00:00.000Z',
  tags: ['emdr', 'trauma', 'terapia'],
};

const landings = [
  {
    slug: 'psicologo-bormujos',
    title: 'Landing — Psicólogo en Bormujos',
    locality: 'bormujos',
    eyebrow: 'Bormujos · Aljarafe',
    h1: 'Psicólogo en Bormujos: terapia que se ajusta a ti.',
    subtitle:
      'Consulta presencial en el Edificio Domocenter (Av. República Argentina). Primera sesión gratuita de 30 minutos.',
    intro:
      'EME Psicología es la consulta de referencia en el Aljarafe para terapia individual, pareja, familiar e infantojuvenil. Trabajamos con un enfoque integrador y atendemos también online a pacientes de toda España.',
    serviceSlugs: ['terapia-individual', 'terapia-pareja', 'terapia-infantojuvenil', 'emdr'],
    faqSlugs: ['cuanto-dura-sesion', 'precios', 'pareja-conflicto'],
  },
  {
    slug: 'psicologo-aljarafe',
    title: 'Landing — Psicólogo en el Aljarafe',
    locality: 'aljarafe',
    eyebrow: 'Aljarafe · Sevilla',
    h1: 'Psicólogo en el Aljarafe: cerca de ti, online si lo prefieres.',
    subtitle:
      'Atendemos a pacientes de Bormujos, Mairena del Aljarafe, Tomares, Castilleja, Espartinas, Bollullos y alrededores. Presencial o videollamada.',
    intro:
      'Llevamos más de 10 años acompañando procesos en el Aljarafe. Conocemos la zona y a sus profesionales: trabajamos coordinadamente con médicos de cabecera, equipos educativos y otros terapeutas cuando hace falta.',
    serviceSlugs: ['terapia-individual', 'terapia-pareja', 'terapia-familiar', 'emdr'],
    faqSlugs: ['cuanto-dura-sesion', 'sesiones-online', 'precios'],
  },
  {
    slug: 'terapia-online-sevilla',
    title: 'Landing — Terapia online (Sevilla / España)',
    locality: 'online',
    eyebrow: 'Online · Toda España',
    h1: 'Terapia online: misma calidad, sin desplazamientos.',
    subtitle:
      'Sesiones por videollamada con la misma profesionalidad y herramientas que en consulta. Apta para personas con horarios complejos, movilidad reducida o que viven fuera del Aljarafe.',
    intro:
      'La terapia online no es un plan B. Es un formato distinto, eficaz para la mayoría de procesos. Tras la primera consulta gratuita, decidimos juntos si encaja con lo que necesitas.',
    serviceSlugs: ['terapia-individual', 'terapia-pareja', 'emdr'],
    faqSlugs: ['sesiones-online', 'pago-online', 'precios'],
  },
  {
    slug: 'peritaje-psicologico-sevilla',
    title: 'Landing — Peritaje psicológico forense en Sevilla',
    locality: 'peritaje',
    eyebrow: 'Peritaje · Sevilla',
    h1: 'Peritaje psicológico forense: rigor y claridad para tu caso.',
    subtitle:
      'Informes periciales para procesos de custodia, idoneidad parental, daño psicológico, mobbing y acoso. Comparecencia en sala si procede.',
    intro:
      'El peritaje no es terapia. Es una evaluación rigurosa que se traduce en un informe técnico defendible ante un juez. Trabajamos en coordinación con tu equipo legal cuando lo necesites.',
    serviceSlugs: ['peritaje-psicologico'],
    faqSlugs: ['peritaje-plazo'],
  },
];

// Build documents -----------------------------------------------------------

interface SeedDoc {
  _id: string;
  _type: string;
  [k: string]: unknown;
}

function buildServiceDocs(): SeedDoc[] {
  return services.map((s) => ({
    _id: key('service', s.slug),
    _type: 'service',
    title: s.title,
    slug: { _type: 'slug', current: s.slug },
    lead: s.lead,
    body: s.body,
    order: s.order,
    cta: s.cta,
  }));
}

function buildTherapistDocs(): SeedDoc[] {
  return therapists.map((t) => ({
    _id: key('therapist', t.slug),
    _type: 'therapist',
    name: t.name,
    slug: { _type: 'slug', current: t.slug },
    jobTitle: t.jobTitle,
    licenseNumber: t.licenseNumber,
    languages: t.languages,
    bio: t.bio,
    formation: t.formation.map((f, idx) => ({
      _key: `f-${idx}`,
      _type: 'item',
      ...f,
    })),
    specialties: t.specialtySlugs.map((slug, idx) => ({
      _key: `sp-${idx}`,
      _type: 'reference',
      _ref: key('service', slug),
    })),
    order: t.order,
  }));
}

function buildFaqDocs(): SeedDoc[] {
  return faqs.map((f) => ({
    _id: key('faq', f.slug),
    _type: 'faq',
    question: f.question,
    answer: f.answer,
    category: f.category,
    order: f.order,
  }));
}

function buildPostDoc(): SeedDoc {
  return {
    _id: key('post', post.slug),
    _type: 'post',
    title: post.title,
    slug: { _type: 'slug', current: post.slug },
    lead: post.lead,
    body: post.body,
    category: post.category,
    datePublished: post.datePublished,
    tags: post.tags,
    author: { _type: 'reference', _ref: key('therapist', post.authorSlug) },
  };
}

function buildLandingDocs(): SeedDoc[] {
  return landings.map((l) => ({
    _id: key('landing', l.slug),
    _type: 'landing',
    title: l.title,
    slug: { _type: 'slug', current: l.slug },
    locality: l.locality,
    sections: [
      {
        _key: 'sec-hero',
        _type: 'heroSection',
        eyebrow: l.eyebrow,
        title: l.h1,
        subtitle: l.subtitle,
        primaryCtaLabel: 'Pedir cita ahora',
        primaryCtaHref: '/agenda-tu-cita',
        secondaryCtaLabel: 'Conocer al equipo',
        secondaryCtaHref: '/equipo',
      },
      {
        _key: 'sec-intro',
        _type: 'richTextSection',
        heading: 'Cómo trabajamos',
        body: [p(l.intro)],
      },
      {
        _key: 'sec-services',
        _type: 'servicesSection',
        heading: 'Servicios destacados',
        lead: 'Selección de servicios más relevantes para esta zona / formato.',
        services: l.serviceSlugs.map((slug, idx) => ({
          _key: `sv-${idx}`,
          _type: 'reference',
          _ref: key('service', slug),
        })),
      },
      {
        _key: 'sec-testimonials',
        _type: 'testimonialsSection',
        heading: 'Lo que dicen quienes ya pasaron por aquí',
        items: [
          {
            _key: 't1',
            quote:
              'Sentí que me escuchaban de verdad desde la primera sesión. Salgo con herramientas, no solo con buenas intenciones.',
            author: 'M., 34',
            context: 'Ansiedad / terapia individual',
          },
          {
            _key: 't2',
            quote:
              'Veníamos pensando en separarnos. Hoy estamos mejor que en cinco años. Aprendimos a discutir sin destruirnos.',
            author: 'C. y D.',
            context: 'Terapia de pareja',
          },
        ],
      },
      {
        _key: 'sec-faq',
        _type: 'faqSection',
        heading: 'Preguntas frecuentes',
        items: l.faqSlugs.map((slug, idx) => ({
          _key: `fq-${idx}`,
          _type: 'reference',
          _ref: key('faq', slug),
        })),
      },
      {
        _key: 'sec-cta',
        _type: 'ctaSection',
        heading: '¿Hablamos?',
        subtitle:
          'Reserva una primera sesión gratuita de 30 minutos. Sin compromiso. Vemos juntos qué necesitas.',
        ctaLabel: 'Pedir cita ahora',
        ctaHref: '/agenda-tu-cita',
      },
    ],
  }));
}

// Run -----------------------------------------------------------------------

async function seed() {
  console.log(`→ Sanity seed (project=${projectId}, dataset=${dataset})`);
  console.log('  Construyendo documentos...');

  const allDocs: SeedDoc[] = [
    settingsDoc,
    ...buildServiceDocs(),
    ...buildTherapistDocs(),
    ...buildFaqDocs(),
    buildPostDoc(),
    ...buildLandingDocs(),
  ];

  console.log(`  ${allDocs.length} documentos para subir.`);

  const tx = client.transaction();
  for (const doc of allDocs) {
    tx.createOrReplace(doc);
  }

  console.log('  Subiendo en una transacción...');
  await tx.commit();

  console.log('✓ Seed completado. Resumen:');
  const counts = allDocs.reduce<Record<string, number>>((acc, d) => {
    acc[d._type] = (acc[d._type] ?? 0) + 1;
    return acc;
  }, {});
  for (const [type, n] of Object.entries(counts)) {
    console.log(`    - ${type}: ${n}`);
  }
}

async function purge() {
  console.log(`→ Sanity purge (project=${projectId}, dataset=${dataset})`);
  const idsToDelete: string[] = [
    settingsDoc._id,
    ...services.map((s) => key('service', s.slug)),
    ...therapists.map((t) => key('therapist', t.slug)),
    ...faqs.map((f) => key('faq', f.slug)),
    key('post', post.slug),
    ...landings.map((l) => key('landing', l.slug)),
  ];
  const tx = client.transaction();
  for (const id of idsToDelete) tx.delete(id);
  await tx.commit();
  console.log(`✓ Eliminados ${idsToDelete.length} documentos del seed.`);
}

const isPurge = process.argv.includes('--purge');
const job = isPurge ? purge() : seed();

job.catch((err: unknown) => {
  console.error('✖ Error en el seed:');
  console.error(err);
  process.exit(1);
});
