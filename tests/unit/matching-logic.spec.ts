import { test, expect } from '@playwright/test';
import { detectCrisis, match } from '../../src/components/ai/matching-logic';
import type { Answers, ServiceRef, TherapistRef } from '../../src/components/ai/matching-types';

/**
 * Tests unitarios de la lógica pura de matching.
 * Se ejecutan con Playwright Test (sin browser) para no añadir Vitest.
 * Los tests del wizard interactivo viven en tests/e2e/matching.spec.ts.
 */

const services: ServiceRef[] = [
  { slug: 'terapia-individual', title: 'Terapia individual', lead: '' },
  { slug: 'terapia-pareja', title: 'Terapia de pareja', lead: '' },
  { slug: 'terapia-familiar', title: 'Terapia familiar', lead: '' },
  { slug: 'terapia-infantojuvenil', title: 'Terapia infantojuvenil', lead: '' },
  { slug: 'emdr', title: 'EMDR', lead: '' },
];

const therapists: TherapistRef[] = [
  {
    slug: 'macarena-espigares',
    name: 'Macarena Espigares',
    jobTitle: 'Psicóloga sanitaria',
    specialtySlugs: ['terapia-individual', 'terapia-pareja', 'emdr', 'peritaje-psicologico'],
  },
  {
    slug: 'demo',
    name: 'Equipo en formación',
    jobTitle: 'Plaza pendiente',
    specialtySlugs: ['terapia-infantojuvenil', 'terapia-familiar'],
  },
];

const baseAnswers: Answers = {
  areas: [],
  who: 'yo',
  prior: 'no',
  format: 'indiferente',
  contexts: [],
  urgency: 'explorando',
  preferences: { gender: 'indiferente' },
};

test.describe('matching-logic > pickServiceSlug', () => {
  test('"who=pareja" gana sobre el área marcada', () => {
    const r = match(
      { ...baseAnswers, areas: ['ansiedad'], who: 'pareja' },
      { services, therapists },
    );
    expect(r.service.slug).toBe('terapia-pareja');
  });

  test('"who=familia" → terapia-familiar', () => {
    const r = match({ ...baseAnswers, who: 'familia' }, { services, therapists });
    expect(r.service.slug).toBe('terapia-familiar');
  });

  test('"who=menor" → terapia-infantojuvenil', () => {
    const r = match({ ...baseAnswers, who: 'menor' }, { services, therapists });
    expect(r.service.slug).toBe('terapia-infantojuvenil');
  });

  test('trauma + who=yo → EMDR', () => {
    const r = match({ ...baseAnswers, areas: ['trauma'] }, { services, therapists });
    expect(r.service.slug).toBe('emdr');
  });

  test('ansiedad sola → terapia-individual', () => {
    const r = match({ ...baseAnswers, areas: ['ansiedad'] }, { services, therapists });
    expect(r.service.slug).toBe('terapia-individual');
  });

  test('sin áreas → terapia-individual por defecto', () => {
    const r = match(baseAnswers, { services, therapists });
    expect(r.service.slug).toBe('terapia-individual');
  });

  test('trauma + ansiedad → trauma gana (EMDR)', () => {
    const r = match({ ...baseAnswers, areas: ['ansiedad', 'trauma'] }, { services, therapists });
    expect(r.service.slug).toBe('emdr');
  });
});

test.describe('matching-logic > pickTherapist', () => {
  test('servicio dentro de specialties → ese terapeuta', () => {
    const r = match({ ...baseAnswers, areas: ['trauma'] }, { services, therapists });
    expect(r.therapist?.slug).toBe('macarena-espigares');
  });

  test('servicio infantojuvenil → terapeuta especializado', () => {
    const r = match({ ...baseAnswers, who: 'menor' }, { services, therapists });
    expect(r.therapist?.slug).toBe('demo');
  });

  test('catálogo vacío de terapeutas → no recomienda', () => {
    const r = match(baseAnswers, { services, therapists: [] });
    expect(r.therapist).toBeUndefined();
    expect(r.service.slug).toBe('terapia-individual');
  });

  test('contexto laboral + who=yo + servicio individual → terapeuta con jobTitle laboral', () => {
    const therapistsWithLaboral: TherapistRef[] = [
      ...therapists,
      {
        slug: 'ivan-alba',
        name: 'Iván Alba',
        jobTitle: 'Psicólogo sanitario · Executive Coach · Psicología Laboral',
        specialtySlugs: ['terapia-individual'],
      },
    ];
    const r = match(
      { ...baseAnswers, contexts: ['trabajo'], areas: ['ansiedad'] },
      { services, therapists: therapistsWithLaboral },
    );
    expect(r.service.slug).toBe('terapia-individual');
    expect(r.therapist?.slug).toBe('ivan-alba');
  });

  test('contexto laboral pero who=pareja → ignora la regla laboral', () => {
    const therapistsWithLaboral: TherapistRef[] = [
      ...therapists,
      {
        slug: 'ivan-alba',
        name: 'Iván Alba',
        jobTitle: 'Psicólogo sanitario · Psicología Laboral',
        specialtySlugs: ['terapia-individual'],
      },
    ];
    const r = match(
      { ...baseAnswers, contexts: ['trabajo'], who: 'pareja' },
      { services, therapists: therapistsWithLaboral },
    );
    expect(r.service.slug).toBe('terapia-pareja');
    // No debe ir a Iván porque viene en pareja
    expect(r.therapist?.slug).not.toBe('ivan-alba');
  });
});

test.describe('matching-logic > crisis detection', () => {
  test('"matarme" → crisis', () => {
    expect(detectCrisis('a veces pienso en matarme')).toBe(true);
  });

  test('mayúsculas y acentos → crisis', () => {
    expect(detectCrisis('AUTOLESIÓN llevo meses')).toBe(true);
  });

  test('texto neutro → no crisis', () => {
    expect(detectCrisis('llevo meses con ansiedad por el trabajo')).toBe(false);
  });

  test('vacío o undefined → no crisis', () => {
    expect(detectCrisis(undefined)).toBe(false);
    expect(detectCrisis('')).toBe(false);
    expect(detectCrisis('   ')).toBe(false);
  });

  test('match() con notes en crisis → result.crisis=true', () => {
    const r = match({ ...baseAnswers, notes: 'no quiero vivir' }, { services, therapists });
    expect(r.crisis).toBe(true);
  });

  test('match() con notes neutras → result.crisis=false', () => {
    const r = match({ ...baseAnswers, notes: 'prefiero por las tardes' }, { services, therapists });
    expect(r.crisis).toBe(false);
  });
});

test.describe('matching-logic > reason text', () => {
  test('reason no contiene términos clínicos prohibidos', () => {
    const r = match({ ...baseAnswers, areas: ['ansiedad'] }, { services, therapists });
    const banned = [
      'diagnóstico',
      'diagnóstic',
      'trastorno',
      'patolog',
      'enfermedad',
      'sufres de',
      'padeces',
    ];
    for (const term of banned) {
      expect(r.reason.toLowerCase()).not.toContain(term);
    }
  });

  test('reason es una frase corta (< 200 caracteres)', () => {
    const r = match({ ...baseAnswers, areas: ['trauma'] }, { services, therapists });
    expect(r.reason.length).toBeLessThan(200);
  });
});
