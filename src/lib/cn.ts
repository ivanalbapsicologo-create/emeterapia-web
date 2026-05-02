/**
 * Filtra falsies y une clases con espacios. Pensado para combinar utilidades
 * Tailwind condicionales sin tirar de `clsx` (evitamos una dep para algo trivial).
 */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter((c): c is string => Boolean(c)).join(' ');
}
