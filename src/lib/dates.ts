/**
 * Small, dependency-free helpers for calendar days (YYYY-MM-DD).
 * Everything works in the phone's local time zone.
 */

const pad = (n: number) => String(n).padStart(2, '0');

export function toDayString(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function parseDay(day: string): Date {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function today(): string {
  return toDayString(new Date());
}

export function isValidDay(day: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  return toDayString(parseDay(day)) === day;
}

export function addDays(day: string, n: number): string {
  const d = parseDay(day);
  d.setDate(d.getDate() + n);
  return toDayString(d);
}

/**
 * Adds calendar months, clamping to the end of the month, so 31 Jan + 1 month
 * is 28 or 29 Feb rather than spilling into March.
 */
export function addMonths(day: string, n: number): string {
  const d = parseDay(day);
  const targetMonth = d.getMonth() + n;
  const first = new Date(d.getFullYear(), targetMonth, 1);
  const lastDay = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  first.setDate(Math.min(d.getDate(), lastDay));
  return toDayString(first);
}

export function addYears(day: string, n: number): string {
  return addMonths(day, n * 12);
}

/** Whole days from `from` to `to`; negative when `to` is earlier. */
export function daysBetween(from: string, to: string): number {
  const a = parseDay(from);
  const b = parseDay(to);
  // Use UTC to avoid daylight-saving off-by-one errors.
  const ua = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const ub = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((ub - ua) / 86_400_000);
}

export function startOfMonth(day: string): string {
  const d = parseDay(day);
  return toDayString(new Date(d.getFullYear(), d.getMonth(), 1));
}

export function daysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

/**
 * The 6x7 grid of days shown in a month calendar, weeks starting on Sunday
 * (as most Indian wall calendars do). Days outside the month are included so
 * the grid is always full.
 */
export function monthGrid(year: number, monthIndex: number): string[] {
  const first = new Date(year, monthIndex, 1);
  const start = new Date(year, monthIndex, 1 - first.getDay());
  const cells: string[] = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    cells.push(toDayString(d));
  }
  return cells;
}

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const monthNames = MONTHS_LONG;
export const weekdayNames = WEEKDAYS_SHORT;

/** Switches month and weekday names for the app language. The arrays change in place. */
export function setDateNames(long: string[], short: string[], weekdays: string[], yearFirst?: { y: string; m: string; d: string }) {
  YEAR_FIRST = yearFirst ?? null;
  MONTHS_LONG.splice(0, 12, ...long);
  MONTHS_SHORT.splice(0, 12, ...short);
  WEEKDAYS_SHORT.splice(0, 7, ...weekdays);
}

/** Year-month-day suffixes for Japanese, Chinese and Korean ("2026年12月17日"); null elsewhere. */
let YEAR_FIRST: { y: string; m: string; d: string } | null = null;

/** "December 2026", or "2026年12月" in Japanese and Chinese. */
export function monthYear(year: number, monthIndex: number): string {
  return YEAR_FIRST ? `${year}${YEAR_FIRST.y}${MONTHS_LONG[monthIndex]}` : `${MONTHS_LONG[monthIndex]} ${year}`;
}

/** "17 Dec 2026", the way dates are usually written in India. */
export function formatDay(day: string, withWeekday = false): string {
  const d = parseDay(day);
  const base = YEAR_FIRST
    ? `${d.getFullYear()}${YEAR_FIRST.y}${d.getMonth() + 1}${YEAR_FIRST.m}${d.getDate()}${YEAR_FIRST.d}`
    : `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`;
  return withWeekday ? `${WEEKDAYS_SHORT[d.getDay()]}, ${base}` : base;
}
