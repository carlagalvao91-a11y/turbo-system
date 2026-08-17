// All date math is done in UTC so it matches how <input type="date"> values
// are parsed (e.g. new Date("2026-08-17") -> UTC midnight), independent of
// the server's local timezone.

export function startOfDay(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

export function addDays(date: Date, days: number): Date {
  const d = startOfDay(date);
  d.setUTCDate(d.getUTCDate() + days);
  return d;
}

export function today(): Date {
  return startOfDay(new Date());
}

/** Number of whole days from `from` to `to` (positive when `to` is later). */
export function diffInDays(to: Date, from: Date): number {
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / msPerDay);
}

export function formatDateBR(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("pt-BR", { timeZone: "UTC" });
}

export function toDateInputValue(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toISOString().slice(0, 10);
}

/** Builds a UTC date for `day` in the given year/month, clamped to the month's last day. */
export function monthDueDate(year: number, monthIndex: number, day: number): Date {
  const lastDayOfMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const clampedDay = Math.min(day, lastDayOfMonth);
  return new Date(Date.UTC(year, monthIndex, clampedDay));
}
