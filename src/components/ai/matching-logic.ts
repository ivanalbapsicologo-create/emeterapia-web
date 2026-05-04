/**
 * Lógica pura de matching. Sin diagnóstico, sin LLM, sin efectos secundarios.
 * Recibe respuestas + catálogos (servicios, terapeutas) y devuelve un match.
 *
 * Diseño: priorizo claridad sobre cleverness. La matriz de decisión es
 * trivialmente revisable por Macarena en code review.
 */

import {
  CRISIS_KEYWORDS,
  type Answers,
  type Area,
  type MatchResult,
  type ServiceRef,
  type TherapistRef,
} from './matching-types';

/**
 * Mapeo de área de trabajo → slug de servicio preferido.
 * Si una respuesta tiene varias áreas, ganan en este orden de prioridad:
 *   trauma > pareja > familia > infancia > resto (individual)
 */
const AREA_TO_SERVICE: Record<Area, string> = {
  trauma: 'emdr',
  pareja: 'terapia-pareja',
  familia: 'terapia-familiar',
  infancia: 'terapia-infantojuvenil',
  ansiedad: 'terapia-individual',
  autoestima: 'terapia-individual',
  duelo: 'terapia-individual',
  crecimiento: 'terapia-individual',
  otro: 'terapia-individual',
};

const AREA_PRIORITY: readonly Area[] = ['trauma', 'pareja', 'familia', 'infancia'];

/**
 * Cuando "quien viene" tiene una respuesta clara, gana sobre el área
 * (alguien marca "ansiedad" pero viene con su pareja → terapia-pareja).
 */
function serviceFromWho(who: Answers['who']): string | null {
  switch (who) {
    case 'pareja':
      return 'terapia-pareja';
    case 'familia':
      return 'terapia-familiar';
    case 'menor':
      return 'terapia-infantojuvenil';
    case 'yo':
      return null;
  }
}

function pickServiceSlug(answers: Answers): string {
  const fromWho = serviceFromWho(answers.who);
  if (fromWho) return fromWho;
  for (const area of AREA_PRIORITY) {
    if (answers.areas.includes(area)) return AREA_TO_SERVICE[area];
  }
  return 'terapia-individual';
}

function pickTherapist(
  serviceSlug: string,
  answers: Answers,
  therapists: readonly TherapistRef[],
): TherapistRef | undefined {
  if (therapists.length === 0) return undefined;

  // Regla especial: si el contexto incluye "trabajo" Y el motivo es individual
  // (terapia-individual), priorizamos al/la terapeuta cuyo jobTitle indica
  // psicología laboral. Hoy esto matchea Iván Alba ("Psicología laboral" en
  // su jobTitle migrado del WP). Si no hay nadie así, sigue el flujo normal.
  if (
    serviceSlug === 'terapia-individual' &&
    answers.contexts.includes('trabajo') &&
    answers.who === 'yo'
  ) {
    const laboralExpert = therapists.find((t) => /laboral|coach/i.test(t.jobTitle ?? ''));
    if (laboralExpert) return laboralExpert;
  }

  // Por defecto: prefiere el primer terapeuta que liste el servicio entre
  // sus especialidades.
  const specialist = therapists.find((t) => t.specialtySlugs.includes(serviceSlug));
  if (specialist) return specialist;
  // Fallback: el primero del catálogo (los seeds lo ordenan).
  return therapists[0];
}

function buildReason(answers: Answers, service: ServiceRef): string {
  // Frases cortas, sin diagnóstico. Reflejan literalmente lo que el usuario marcó.
  if (
    answers.contexts.includes('trabajo') &&
    answers.who === 'yo' &&
    service.slug === 'terapia-individual'
  ) {
    return `Lo que cuentas tiene un componente laboral. ${service.title} con enfoque integrador encaja.`;
  }
  if (answers.who === 'pareja') {
    return `Vienes con tu pareja: lo trabajamos en ${service.title.toLowerCase()}.`;
  }
  if (answers.who === 'familia') {
    return `Para procesos familiares: ${service.title.toLowerCase()}.`;
  }
  if (answers.who === 'menor') {
    return `Acompañamiento adaptado a la edad: ${service.title.toLowerCase()}.`;
  }
  if (answers.areas.includes('trauma')) {
    return `Cuando lo que cuesta es procesar una experiencia, ${service.title} suele encajar.`;
  }
  if (answers.areas.length > 0) {
    const human = answers.areas.length === 1 ? answers.areas[0] : 'lo que comentas';
    return `Para ${human}, ${service.title.toLowerCase()} es el espacio habitual.`;
  }
  return `${service.title} es nuestro punto de partida más común.`;
}

export function detectCrisis(text: string | undefined): boolean {
  if (!text) return false;
  const normalized = text.toLowerCase().trim();
  return CRISIS_KEYWORDS.some((kw) => normalized.includes(kw));
}

export function match(
  answers: Answers,
  catalog: { services: readonly ServiceRef[]; therapists: readonly TherapistRef[] },
): MatchResult {
  if (detectCrisis(answers.notes)) {
    // En crisis no devolvemos recomendación normal: el frontend muestra
    // recursos de emergencia y aborta el flujo.
    return {
      service: catalog.services[0] ?? {
        slug: 'terapia-individual',
        title: 'Terapia individual',
        lead: '',
      },
      reason: 'Crisis: ver recursos de emergencia.',
      crisis: true,
    };
  }

  const serviceSlug = pickServiceSlug(answers);
  const service = catalog.services.find((s) => s.slug === serviceSlug) ??
    catalog.services[0] ?? {
      slug: serviceSlug,
      title: 'Terapia individual',
      lead: '',
    };

  const therapist = pickTherapist(serviceSlug, answers, catalog.therapists);

  return {
    service,
    ...(therapist ? { therapist } : {}),
    reason: buildReason(answers, service),
    crisis: false,
  };
}
