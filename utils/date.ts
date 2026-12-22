/**
 * Local-time date helpers.
 *
 * Transactions store `transaction_date` as a full ISO (UTC) string, which sorts
 * and compares correctly as text. But calendar concepts (today, this week,
 * this month) must be computed in the user's LOCAL timezone, otherwise an
 * expense logged at 1am IST lands on "yesterday". Never use
 * `toISOString().split('T')[0]` to get a calendar day — use `dayKey()`.
 */

const pad = (n: number) => String(n).padStart(2, '0');

/** YYYY-MM-DD for a Date, in local time. */
export function dayKey(d: Date = new Date()): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Local calendar day (YYYY-MM-DD) of a stored ISO timestamp. */
export function dayKeyFromISO(iso: string): string {
  return dayKey(new Date(iso));
}

/** Parse YYYY-MM-DD as a local-midnight Date. */
export function parseDayKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** ISO timestamp for local midnight at the start of the current month. */
export function monthStartISO(now: Date = new Date()): string {
  return new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
}

/** ISO timestamp for local midnight at the start of next month (exclusive end). */
export function nextMonthStartISO(now: Date = new Date()): string {
  return new Date(now.getFullYear(), now.getMonth() + 1, 1).toISOString();
}

/** Monday of the current week, local time, as YYYY-MM-DD. */
export function weekStartKey(now: Date = new Date()): string {
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const day = monday.getDay(); // 0 = Sun
  monday.setDate(monday.getDate() + (day === 0 ? -6 : 1 - day));
  return dayKey(monday);
}

export type SpendPeriod = 'Week' | 'Month' | 'Quarter';

/** ISO timestamp at which the given period began (local time). */
export function periodStartISO(period: SpendPeriod, now: Date = new Date()): string {
  if (period === 'Week') return parseDayKey(weekStartKey(now)).toISOString();
  if (period === 'Month') return monthStartISO(now);
  const qMonth = Math.floor(now.getMonth() / 3) * 3;
  return new Date(now.getFullYear(), qMonth, 1).toISOString();
}

/** Days elapsed (>=1) since the period began, inclusive of today. */
export function daysIntoPeriod(period: SpendPeriod, now: Date = new Date()): number {
  const start = new Date(periodStartISO(period, now));
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.max(1, Math.round((today.getTime() - start.getTime()) / 86400000) + 1);
}

/** Days left in the current month including today. */
export function daysLeftInMonth(now: Date = new Date()): number {
  const last = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  return last - now.getDate() + 1;
}

/** The weeks of a month, Monday first, with null for days outside it. */
export function monthGrid(month: Date): (Date | null)[][] {
  const y = month.getFullYear();
  const m = month.getMonth();
  const lead = (new Date(y, m, 1).getDay() + 6) % 7; // Monday = 0
  const count = new Date(y, m + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array<null>(lead).fill(null),
    ...Array.from({ length: count }, (_, i) => new Date(y, m, i + 1)),
  ];
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
}
