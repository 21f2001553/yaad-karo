/**
 * Checks data that comes from outside the app (a Drive backup file) before it
 * replaces what is on the device. Anything malformed is dropped, not trusted.
 */
import { CATEGORIES } from './categories.ts';
import { isValidDay } from './dates.ts';
import { RELATIONS, type FamilyMember } from './family.ts';
import type { Reminder } from './types.ts';

const str = (v: unknown, max: number): v is string => typeof v === 'string' && v.length <= max;

export function validReminders(input: unknown): Reminder[] {
  if (!Array.isArray(input)) return [];
  return input.filter((r): r is Reminder => {
    if (!r || typeof r !== 'object') return false;
    const x = r as Record<string, unknown>;
    const repeat = x.repeat as { kind?: unknown; every?: unknown } | undefined;
    return (
      str(x.id, 80) &&
      str(x.title, 200) &&
      str(x.person, 100) &&
      str(x.dueDate, 10) &&
      (x.autoPay === undefined || typeof x.autoPay === 'boolean') &&
      (x.payFrom === undefined || str(x.payFrom, 60)) &&
      isValidDay(x.dueDate) &&
      CATEGORIES.some((c) => c.id === x.category) &&
      (x.status === 'active' || x.status === 'done') &&
      Array.isArray(x.alertDays) &&
      x.alertDays.every((n) => Number.isInteger(n) && n >= 0 && n <= 365) &&
      !!repeat &&
      (repeat.kind === 'none' || (['days', 'months', 'years'].includes(String(repeat.kind)) && Number.isInteger(repeat.every) && (repeat.every as number) > 0))
    );
  });
}

export function validMembers(input: unknown): FamilyMember[] {
  if (!Array.isArray(input)) return [];
  return input.filter((m): m is FamilyMember => {
    if (!m || typeof m !== 'object') return false;
    const x = m as Record<string, unknown>;
    return (
      str(x.id, 80) &&
      str(x.name, 100) &&
      RELATIONS.some((r) => r.id === x.relation) &&
      str(x.color, 9) &&
      /^#[0-9A-Fa-f]{6}$/.test(x.color) &&
      (x.email === undefined || str(x.email, 254)) &&
      (x.phone === undefined || str(x.phone, 20))
    );
  });
}
