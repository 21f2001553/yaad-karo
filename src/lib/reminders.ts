/**
 * Pure reminder logic: urgency, renewing, and which alerts to fire when.
 * No React, no storage, no Expo, so it can be unit tested with plain Node.
 */
import type { Reminder, RepeatRule, Urgency } from './types.ts';
import { addDays, addMonths, addYears, daysBetween, parseDay } from './dates.ts';

export function nextOccurrence(day: string, repeat: RepeatRule): string | null {
  switch (repeat.kind) {
    case 'none':
      return null;
    case 'days':
      return addDays(day, Math.max(1, repeat.every));
    case 'months':
      return addMonths(day, Math.max(1, repeat.every));
    case 'years':
      return addYears(day, Math.max(1, repeat.every));
  }
}

/**
 * What pressing "Renewed" does: a repeating reminder rolls forward to its next
 * due date after today; a one-time reminder is marked done.
 */
export function renew(r: Reminder, todayDay: string, nowIso: string): Reminder {
  let next = nextOccurrence(r.dueDate, r.repeat);
  if (next === null) {
    return { ...r, status: 'done', updatedAt: nowIso, lastRenewedAt: nowIso };
  }
  // If the user renews late, keep rolling until the date is in the future.
  let guard = 0;
  while (daysBetween(todayDay, next) <= 0 && guard++ < 1000) {
    next = nextOccurrence(next, r.repeat)!;
  }
  return { ...r, dueDate: next, status: 'active', updatedAt: nowIso, lastRenewedAt: nowIso };
}

export function urgencyOf(r: Reminder, todayDay: string): Urgency {
  if (r.status === 'done') return 'done';
  const d = daysBetween(todayDay, r.dueDate);
  if (d < 0) return 'overdue';
  if (d <= 7) return 'week';
  if (d <= 30) return 'month';
  return 'later';
}

export function sortByDue(a: Reminder, b: Reminder): number {
  if (a.dueDate !== b.dueDate) return a.dueDate < b.dueDate ? -1 : 1;
  return a.title.localeCompare(b.title);
}

export interface PlannedAlert {
  reminderId: string;
  /** Stable id, so re-scheduling replaces rather than duplicates. */
  key: string;
  fireAt: Date;
  /** Days left until due at fire time; negative means overdue. */
  daysLeft: number;
}

/** How many days after the due date we keep nagging if nothing was done. */
export const OVERDUE_NAG_DAYS = 3;

/**
 * Every alert a single reminder should produce from `now` onwards, at
 * `hour`:00 local time on each alert day, plus a daily nag for a few days
 * after the due date until the user marks it renewed.
 */
export function plannedAlertsFor(r: Reminder, now: Date, hour = 9): PlannedAlert[] {
  if (r.status !== 'active') return [];
  const offsets = new Set<number>(r.alertDays.filter((n) => n >= 0));
  for (let i = 1; i <= OVERDUE_NAG_DAYS; i++) offsets.add(-i);

  const alerts: PlannedAlert[] = [];
  for (const before of offsets) {
    const day = addDays(r.dueDate, -before);
    const fireAt = parseDay(day);
    fireAt.setHours(hour, 0, 0, 0);
    if (fireAt.getTime() <= now.getTime()) continue;
    alerts.push({ reminderId: r.id, key: `${r.id}:${before}`, fireAt, daysLeft: before });
  }
  return alerts.sort((a, b) => a.fireAt.getTime() - b.fireAt.getTime());
}

/**
 * The soonest alerts across all reminders. iOS keeps at most 64 pending
 * local notifications per app, so we schedule the nearest `limit` and
 * re-plan every time the app opens or data changes.
 */
export function planAlerts(reminders: Reminder[], now: Date, limit = 60, hour = 9): PlannedAlert[] {
  return reminders
    .flatMap((r) => plannedAlertsFor(r, now, hour))
    .sort((a, b) => a.fireAt.getTime() - b.fireAt.getTime())
    .slice(0, limit);
}
