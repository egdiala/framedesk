const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const absolute = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" });

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["day", 24 * 3600],
  ["hour", 3600],
  ["minute", 60],
];

const shortDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });
const RELATIVE_LIMIT_S = 7 * 24 * 3600;

/**
 * Relative within the last week, an absolute date beyond it ("4 years ago" is vaguer than a date).
 * A timestamp slightly in the future (clock skew) reads as "just now", never "in 22 hours".
 */
export function formatRelative(iso: string, now: number = Date.now()): string {
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return "—";
  const seconds = Math.min(0, (time - now) / 1000);
  if (-seconds > RELATIVE_LIMIT_S) return shortDate.format(time);
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size) return relative.format(Math.round(seconds / size), unit);
  }
  return "just now";
}

export const formatAbsolute = (iso: string) => absolute.format(new Date(iso));

export const titleCase = (s: string) => s.charAt(0) + s.slice(1).toLowerCase();
