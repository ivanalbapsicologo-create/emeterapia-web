/**
 * Wizard de matching de 5 pasos. Determinista (sin LLM, sin diagnóstico).
 *
 * Comportamiento:
 *   - El componente recibe los catálogos de servicios y terapeutas como
 *     props (los lee la página `.astro` desde Sanity en build).
 *   - Toda la lógica de matching está en `./matching-logic.ts`, lo que
 *     facilita testearla sin React.
 *   - Si el usuario escribe palabras-clave de crisis en el campo libre,
 *     el wizard sale del flujo y muestra recursos 024/112.
 *   - Sin localStorage / cookies. Las respuestas se mantienen en memoria
 *     hasta que el usuario navega fuera o cierra la pestaña.
 *   - Tracking opcional: dispara un evento Plausible "matching:complete"
 *     con el slug del servicio recomendado, sin enviar las respuestas.
 */

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { detectCrisis, match as runMatch } from './matching-logic';
import type {
  Answers,
  Area,
  Context,
  Format,
  Gender,
  MatchResult,
  ServiceRef,
  TherapistRef,
  Urgency,
  Who,
} from './matching-types';

interface Props {
  services: readonly ServiceRef[];
  therapists: readonly TherapistRef[];
  /** URL base para reservar (Cal.com). */
  bookingUrl: string;
}

const AREA_OPTIONS: Array<{ value: Area; label: string; emoji: string }> = [
  { value: 'autoestima', label: 'Autoestima', emoji: '✷' },
  { value: 'ansiedad', label: 'Ansiedad / estrés', emoji: '◐' },
  { value: 'pareja', label: 'Pareja', emoji: '◇' },
  { value: 'familia', label: 'Familia', emoji: '◯' },
  { value: 'infancia', label: 'Hijo o hija', emoji: '✦' },
  { value: 'duelo', label: 'Duelo / pérdida', emoji: '❅' },
  { value: 'trauma', label: 'Una experiencia que pesa', emoji: '◑' },
  { value: 'crecimiento', label: 'Crecimiento personal', emoji: '✺' },
  { value: 'otro', label: 'Otro', emoji: '∗' },
];

const WHO_OPTIONS: Array<{ value: Who; label: string }> = [
  { value: 'yo', label: 'Yo' },
  { value: 'pareja', label: 'Mi pareja y yo' },
  { value: 'familia', label: 'Mi familia' },
  { value: 'menor', label: 'Mi hijo/a' },
];

const FORMAT_OPTIONS: Array<{ value: Format; label: string; sub: string }> = [
  { value: 'presencial', label: 'Presencial', sub: 'En Bormujos (Aljarafe)' },
  { value: 'online', label: 'Online', sub: 'Por videollamada' },
  { value: 'indiferente', label: 'Me da igual', sub: 'Lo decidimos juntas' },
];

const GENDER_OPTIONS: Array<{ value: Gender; label: string }> = [
  { value: 'indiferente', label: 'Indiferente' },
  { value: 'mujer', label: 'Mujer' },
  { value: 'hombre', label: 'Hombre' },
];

const CONTEXT_OPTIONS: Array<{ value: Context; label: string; emoji: string }> = [
  { value: 'trabajo', label: 'Trabajo', emoji: '◆' },
  { value: 'estudios', label: 'Estudios', emoji: '◇' },
  { value: 'familia', label: 'Familia', emoji: '◯' },
  { value: 'pareja', label: 'Pareja', emoji: '◈' },
  { value: 'salud', label: 'Salud', emoji: '✚' },
  { value: 'otro', label: 'Otro', emoji: '∗' },
];

const URGENCY_OPTIONS: Array<{ value: Urgency; label: string; sub: string }> = [
  { value: 'ya', label: 'Es urgente', sub: 'Quiero empezar ya' },
  { value: 'esta-semana', label: 'Esta semana o la próxima', sub: 'Pronto, sin prisa' },
  { value: 'explorando', label: 'Estoy explorando', sub: 'Sin urgencia' },
];

const STEPS = ['areas', 'who', 'prior', 'format', 'context', 'urgency', 'preferences'] as const;
type StepId = (typeof STEPS)[number];

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        'min-h-11 rounded-full border px-4 py-2 text-sm font-medium transition-all ' +
        (active
          ? 'border-brand-600 bg-brand-600 text-paper'
          : 'border-line bg-paper text-ink hover:border-brand-300 hover:bg-brand-50')
      }
      aria-pressed={active}
    >
      {children}
    </button>
  );
}

function ProgressBar({ current, total }: { current: number; total: number }) {
  const pct = Math.round(((current + 1) / total) * 100);
  return (
    <div className="bg-line/60 h-1.5 w-full overflow-hidden rounded-full">
      <div
        className="bg-brand-500 h-full transition-all duration-300"
        style={{ width: `${pct}%` }}
        aria-hidden="true"
      />
    </div>
  );
}

function CrisisCard() {
  return (
    <div className="bg-coral-50 border-coral-300 rounded-3xl border-2 p-8">
      <p className="text-coral-700 text-sm font-semibold tracking-wide uppercase">
        Recursos urgentes
      </p>
      <h2 className="font-display text-ink mt-3 text-3xl font-semibold">
        Lo que cuentas necesita atención inmediata.
      </h2>
      <p className="text-ink-soft mt-4 text-lg">
        Si tú o alguien cercano está en riesgo, llama ahora mismo a uno de estos teléfonos — son
        gratuitos, confidenciales y atienden las 24 horas:
      </p>
      <ul className="mt-6 space-y-3">
        <li className="bg-paper flex items-center justify-between rounded-2xl p-4">
          <div>
            <p className="text-ink font-display text-2xl font-semibold">024</p>
            <p className="text-ink-soft text-sm">Línea de atención a la conducta suicida</p>
          </div>
          <a
            href="tel:024"
            className="bg-coral-600 text-paper hover:bg-coral-700 rounded-lg px-5 py-3 text-sm font-semibold"
          >
            Llamar
          </a>
        </li>
        <li className="bg-paper flex items-center justify-between rounded-2xl p-4">
          <div>
            <p className="text-ink font-display text-2xl font-semibold">112</p>
            <p className="text-ink-soft text-sm">Emergencias generales</p>
          </div>
          <a
            href="tel:112"
            className="bg-coral-600 text-paper hover:bg-coral-700 rounded-lg px-5 py-3 text-sm font-semibold"
          >
            Llamar
          </a>
        </li>
      </ul>
      <p className="text-ink-muted mt-6 text-sm">
        EME Psicología no atiende emergencias. Esta orientación se ha pausado para que recibas la
        ayuda adecuada lo antes posible.
      </p>
    </div>
  );
}

function ResultCard({
  result,
  bookingUrl,
  onRestart,
}: {
  result: MatchResult;
  bookingUrl: string;
  onRestart: () => void;
}) {
  const therapistFirst = result.therapist?.name?.split(' ')[0];
  return (
    <div className="bg-mint-50 rounded-3xl p-8 md:p-10">
      <p className="text-brand-700 text-sm font-semibold tracking-wide uppercase">Lo que vemos</p>
      <h2 className="font-display text-ink mt-3 text-3xl font-semibold">
        {result.therapist
          ? `${result.therapist.name} suele acompañar bien lo que nos cuentas.`
          : `${result.service.title} suele encajar.`}
      </h2>
      <p className="text-ink-soft mt-4 text-lg">{result.reason}</p>
      {result.therapist?.jobTitle && (
        <p className="text-ink-muted mt-1 text-sm">{result.therapist.jobTitle}</p>
      )}
      <div className="bg-paper mt-6 rounded-2xl p-5">
        <p className="text-ink-muted text-xs tracking-wide uppercase">Propuesta</p>
        <p className="text-ink mt-1 text-lg">
          <strong>Primera sesión gratuita</strong> de 30 minutos
          {therapistFirst ? ` con ${therapistFirst}` : ''}. Sin compromiso.
        </p>
        <p className="text-ink-soft mt-2 text-sm">
          En esta primera llamada vemos si encajamos y, si seguimos, planificamos juntos.
        </p>
      </div>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <a
          href={bookingUrl}
          className="bg-brand-600 text-paper hover:bg-brand-700 inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-6 text-base font-semibold"
          data-event="matching:cta-click"
        >
          Reservar primera sesión
        </a>
        <a
          href={`/servicios/${result.service.slug}`}
          className="bg-paper text-brand-800 border-brand-200 hover:bg-brand-100 inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border px-6 text-base font-semibold"
        >
          Ver más sobre {result.service.title}
        </a>
        <button
          type="button"
          onClick={onRestart}
          className="text-ink-soft hover:text-ink min-h-12 px-4 text-sm underline"
        >
          Volver a empezar
        </button>
      </div>
      <p className="text-ink-muted mt-6 text-xs">
        Esto es orientación para que la primera sesión sea más útil. No es ni pretende ser un
        diagnóstico.
      </p>
    </div>
  );
}

export default function MatchingWizard({ services, therapists, bookingUrl }: Props) {
  const [stepIndex, setStepIndex] = useState(0);
  const [areas, setAreas] = useState<Area[]>([]);
  const [who, setWho] = useState<Who | null>(null);
  const [prior, setPrior] = useState<'si' | 'no' | null>(null);
  const [format, setFormat] = useState<Format | null>(null);
  const [contexts, setContexts] = useState<Context[]>([]);
  const [urgency, setUrgency] = useState<Urgency | null>(null);
  const [gender, setGender] = useState<Gender>('indiferente');
  const [notes, setNotes] = useState('');
  const [done, setDone] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setHydrated(true);
  }, []);

  const currentStep: StepId = STEPS[stepIndex] ?? 'areas';

  const canAdvance = useMemo(() => {
    switch (currentStep) {
      case 'areas':
        return areas.length > 0;
      case 'who':
        return who !== null;
      case 'prior':
        return prior !== null;
      case 'format':
        return format !== null;
      case 'context':
        return contexts.length > 0;
      case 'urgency':
        return urgency !== null;
      case 'preferences':
        return true; // step opcional
    }
  }, [currentStep, areas, who, prior, format, contexts, urgency]);

  const result = useMemo<MatchResult | null>(() => {
    if (!done || who === null || prior === null || format === null || urgency === null) return null;
    const answers: Answers = {
      areas,
      who,
      prior,
      format,
      contexts,
      urgency,
      preferences: { gender },
      ...(notes.trim() ? { notes: notes.trim() } : {}),
    };
    const r = runMatch(answers, { services, therapists });
    // Plausible: solo el slug del servicio, nunca las respuestas.
    if (typeof window !== 'undefined' && !r.crisis) {
      const w = window as unknown as {
        plausible?: (event: string, options?: { props?: Record<string, string> }) => void;
      };
      w.plausible?.('matching:complete', { props: { service: r.service.slug } });
    }
    return r;
  }, [done, areas, who, prior, format, contexts, urgency, gender, notes, services, therapists]);

  const showCrisis = notes.trim().length > 0 && detectCrisis(notes);

  const restart = () => {
    setDone(false);
    setStepIndex(0);
    setAreas([]);
    setWho(null);
    setPrior(null);
    setFormat(null);
    setContexts([]);
    setUrgency(null);
    setGender('indiferente');
    setNotes('');
  };

  if (showCrisis) {
    return <CrisisCard />;
  }

  if (done && result) {
    return <ResultCard result={result} bookingUrl={bookingUrl} onRestart={restart} />;
  }

  const handleNext = () => {
    if (stepIndex < STEPS.length - 1) {
      setStepIndex(stepIndex + 1);
    } else {
      setDone(true);
    }
  };

  const handleBack = () => {
    if (stepIndex > 0) setStepIndex(stepIndex - 1);
  };

  return (
    <div
      className="bg-paper border-line/60 shadow-soft rounded-3xl border p-6 md:p-10"
      data-eme-wizard-hydrated={hydrated ? 'true' : 'false'}
    >
      <div className="flex items-center justify-between gap-4">
        <p className="text-brand-700 text-xs font-semibold tracking-wide uppercase">
          Paso {stepIndex + 1} de {STEPS.length}
        </p>
        <button
          type="button"
          onClick={restart}
          className="text-ink-muted hover:text-ink-soft text-xs underline"
        >
          Reiniciar
        </button>
      </div>
      <div className="mt-3">
        <ProgressBar current={stepIndex} total={STEPS.length} />
      </div>

      <div className="mt-8 min-h-[280px]">
        {currentStep === 'areas' && (
          <div>
            <h2 className="font-display text-ink text-3xl font-semibold">
              ¿Qué te gustaría trabajar?
            </h2>
            <p className="text-ink-soft mt-2">Marca todo lo que encaje. Sin etiquetas clínicas.</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {AREA_OPTIONS.map((opt) => (
                <Chip
                  key={opt.value}
                  active={areas.includes(opt.value)}
                  onClick={() => {
                    setAreas((prev) =>
                      prev.includes(opt.value)
                        ? prev.filter((a) => a !== opt.value)
                        : [...prev, opt.value],
                    );
                  }}
                >
                  <span className="mr-1.5" aria-hidden="true">
                    {opt.emoji}
                  </span>
                  {opt.label}
                </Chip>
              ))}
            </div>
          </div>
        )}

        {currentStep === 'who' && (
          <div>
            <h2 className="font-display text-ink text-3xl font-semibold">¿Quién va a venir?</h2>
            <p className="text-ink-soft mt-2">
              Esto nos ayuda a sugerir el formato adecuado, no el contenido de la sesión.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {WHO_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setWho(opt.value)}
                  className={
                    'min-h-16 rounded-2xl border p-5 text-left transition-all ' +
                    (who === opt.value
                      ? 'border-brand-600 bg-brand-50 ring-brand-200 ring-2'
                      : 'border-line bg-paper hover:border-brand-300')
                  }
                  aria-pressed={who === opt.value}
                >
                  <p className="text-ink font-semibold">{opt.label}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {currentStep === 'prior' && (
          <div>
            <h2 className="font-display text-ink text-3xl font-semibold">
              ¿Has hecho terapia antes?
            </h2>
            <p className="text-ink-soft mt-2">
              No es ni mejor ni peor — solo nos ayuda a no repetir lo que ya sabes.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                { value: 'si' as const, label: 'Sí' },
                { value: 'no' as const, label: 'No, sería la primera vez' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setPrior(opt.value)}
                  className={
                    'min-h-16 rounded-2xl border p-5 text-left transition-all ' +
                    (prior === opt.value
                      ? 'border-brand-600 bg-brand-50 ring-brand-200 ring-2'
                      : 'border-line bg-paper hover:border-brand-300')
                  }
                  aria-pressed={prior === opt.value}
                >
                  <p className="text-ink font-semibold">{opt.label}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {currentStep === 'format' && (
          <div>
            <h2 className="font-display text-ink text-3xl font-semibold">¿Presencial u online?</h2>
            <p className="text-ink-soft mt-2">
              La eficacia es equivalente para la mayoría de procesos. Importa más lo que te encaje a
              ti.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {FORMAT_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setFormat(opt.value)}
                  className={
                    'min-h-20 rounded-2xl border p-5 text-left transition-all ' +
                    (format === opt.value
                      ? 'border-brand-600 bg-brand-50 ring-brand-200 ring-2'
                      : 'border-line bg-paper hover:border-brand-300')
                  }
                  aria-pressed={format === opt.value}
                >
                  <p className="text-ink font-semibold">{opt.label}</p>
                  <p className="text-ink-soft mt-1 text-sm">{opt.sub}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {currentStep === 'context' && (
          <div>
            <h2 className="font-display text-ink text-3xl font-semibold">
              ¿Dónde está pasando esto?
            </h2>
            <p className="text-ink-soft mt-2">
              Marca lo que aplique. Nos ayuda a entender el contexto.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {CONTEXT_OPTIONS.map((opt) => (
                <Chip
                  key={opt.value}
                  active={contexts.includes(opt.value)}
                  onClick={() => {
                    setContexts((prev) =>
                      prev.includes(opt.value)
                        ? prev.filter((c) => c !== opt.value)
                        : [...prev, opt.value],
                    );
                  }}
                >
                  <span className="mr-1.5" aria-hidden="true">
                    {opt.emoji}
                  </span>
                  {opt.label}
                </Chip>
              ))}
            </div>
          </div>
        )}

        {currentStep === 'urgency' && (
          <div>
            <h2 className="font-display text-ink text-3xl font-semibold">
              ¿Cuándo te gustaría empezar?
            </h2>
            <p className="text-ink-soft mt-2">
              Esto solo nos ayuda a priorizar el contacto, no influye en lo que te recomendamos.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {URGENCY_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setUrgency(opt.value)}
                  className={
                    'min-h-20 rounded-2xl border p-5 text-left transition-all ' +
                    (urgency === opt.value
                      ? 'border-brand-600 bg-brand-50 ring-brand-200 ring-2'
                      : 'border-line bg-paper hover:border-brand-300')
                  }
                  aria-pressed={urgency === opt.value}
                >
                  <p className="text-ink font-semibold">{opt.label}</p>
                  <p className="text-ink-soft mt-1 text-sm">{opt.sub}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {currentStep === 'preferences' && (
          <div>
            <h2 className="font-display text-ink text-3xl font-semibold">
              ¿Hay algo más que te importe?
            </h2>
            <p className="text-ink-soft mt-2">Todo opcional.</p>
            <fieldset className="mt-6">
              <legend className="text-ink text-sm font-semibold">Profesional</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {GENDER_OPTIONS.map((opt) => (
                  <Chip
                    key={opt.value}
                    active={gender === opt.value}
                    onClick={() => setGender(opt.value)}
                  >
                    {opt.label}
                  </Chip>
                ))}
              </div>
            </fieldset>
            <div className="mt-6">
              <label htmlFor="matching-notes" className="text-ink text-sm font-semibold">
                Algo más que quieras contarnos (opcional)
              </label>
              <textarea
                id="matching-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="border-line bg-paper text-ink focus-visible:border-brand-400 focus-visible:ring-brand-200 mt-2 w-full rounded-lg border p-3 text-base focus-visible:ring-2 focus-visible:outline-none"
                placeholder="Ej: prefiero por las tardes, llevo un mes así, me cuesta hablar de esto…"
              />
              <p className="text-ink-muted mt-2 text-xs">
                Esto se queda en tu navegador. No lo almacenamos ni lo enviamos a un modelo de
                inteligencia artificial.
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="border-line/60 mt-10 flex items-center justify-between gap-3 border-t pt-6">
        <button
          type="button"
          onClick={handleBack}
          disabled={stepIndex === 0}
          className="text-ink-soft hover:text-ink min-h-11 px-4 text-sm font-medium disabled:opacity-30"
        >
          ← Atrás
        </button>
        <button
          type="button"
          onClick={handleNext}
          disabled={!canAdvance}
          className="bg-brand-600 text-paper hover:bg-brand-700 inline-flex min-h-12 items-center justify-center rounded-lg px-6 font-semibold disabled:opacity-40"
        >
          {stepIndex === STEPS.length - 1 ? 'Ver resultado' : 'Siguiente →'}
        </button>
      </div>
    </div>
  );
}
