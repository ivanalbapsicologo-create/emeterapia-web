/**
 * Tipos compartidos entre el wizard React y la lógica de matching pura.
 * Mantenerlo separado permite testear `matching-logic.ts` sin React.
 */

export type Area =
  | 'autoestima'
  | 'ansiedad'
  | 'duelo'
  | 'pareja'
  | 'familia'
  | 'infancia'
  | 'trauma'
  | 'crecimiento'
  | 'otro';

export type Who = 'yo' | 'pareja' | 'familia' | 'menor';

export type Prior = 'si' | 'no';

export type Format = 'presencial' | 'online' | 'indiferente';

export type Gender = 'mujer' | 'hombre' | 'indiferente';

export interface Answers {
  areas: Area[];
  who: Who;
  prior: Prior;
  format: Format;
  /** Texto libre opcional. NUNCA enviado a un LLM en este flujo determinista. */
  notes?: string;
  preferences: {
    gender: Gender;
  };
}

export interface ServiceRef {
  slug: string;
  title: string;
  lead: string;
}

export interface TherapistRef {
  slug: string;
  name: string;
  jobTitle: string;
  /** Slugs de especialidades que cubre. */
  specialtySlugs: string[];
}

export interface MatchResult {
  /** Servicio principal recomendado. */
  service: ServiceRef;
  /** Terapeuta recomendado, si hay match claro. */
  therapist?: TherapistRef;
  /** Frase corta explicando por qué (1 línea, sin diagnóstico). */
  reason: string;
  /** Si las respuestas activaron el protocolo de crisis. */
  crisis: boolean;
}

/**
 * Marcadores que activan el protocolo de crisis. Si aparecen en el campo
 * libre `notes`, el wizard sale del flujo y muestra recursos de emergencia.
 * Lista mínima en español; ampliar con feedback de Macarena.
 */
export const CRISIS_KEYWORDS: readonly string[] = [
  'suicid',
  'matarme',
  'matarse',
  'quitarme la vida',
  'no quiero vivir',
  'autolesion',
  'autolesión',
  'cortarme',
  'hacerme daño',
  'hacerme dano',
];
