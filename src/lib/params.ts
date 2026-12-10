// Helpers for reading values that arrive in a URL or a form.

export type SearchParams = Promise<
  Record<string, string | string[] | undefined>
>;

/** True for a database id like "42". Anything else never reaches a query. */
export function isId(value: unknown): value is string {
  return typeof value === "string" && /^\d{1,18}$/.test(value);
}

export function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

/** Typed search text with control characters (tabs, line breaks, null) turned into spaces. */
export function cleanSearch(value: string, maxLength: number): string {
  return value
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .trim()
    .slice(0, maxLength);
}

export const MAX_WEEK = 18;

/** A week number from 1 to 18, or null when missing or not valid. */
export function parseWeek(value: string): number | null {
  if (!/^\d{1,2}$/.test(value)) return null;
  const week = Number(value);
  return week >= 1 && week <= MAX_WEEK ? week : null;
}
