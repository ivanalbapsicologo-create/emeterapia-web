type PlausibleProps = Record<string, string | number | boolean>;
type PlausibleFn = (event: string, options?: { props?: PlausibleProps }) => void;

declare global {
  interface Window {
    plausible?: PlausibleFn;
  }
}

/**
 * Dispara un evento custom en Plausible si el script está cargado.
 * No-op en SSR o si Plausible no está activo (modo dev sin domain configurado).
 *
 * Eventos clave que conviene trackear: `cta-click` (con prop `location`),
 * `form-submit`, `phone-click`, `whatsapp-click`, `pre-evaluador-complete`.
 */
export function trackEvent(name: string, props?: PlausibleProps): void {
  if (typeof window === 'undefined') return;
  if (typeof window.plausible !== 'function') return;
  window.plausible(name, props ? { props } : undefined);
}

export {};
