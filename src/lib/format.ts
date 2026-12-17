import { t } from '@/i18n';
import { daysBetween } from './dates';
import type { Reminder, RepeatRule } from './types';

export function dueLabel(r: Reminder, todayDay: string): string {
  if (r.status === 'done') return t('due.done');
  const d = daysBetween(todayDay, r.dueDate);
  if (d === 0) return t('due.today');
  if (d === 1) return t('due.tomorrow');
  if (d > 1) return t('due.inDays', { n: d });
  if (d === -1) return t('due.overdueOne');
  return t('due.overdueDays', { n: -d });
}

export function repeatLabel(rule: RepeatRule): string {
  switch (rule.kind) {
    case 'none':
      return t('repeat.none');
    case 'days':
      if (rule.every === 1) return t('repeat.day');
      if (rule.every === 7) return t('repeat.week');
      if (rule.every === 14) return t('repeat.fortnight');
      return t('repeat.days', { n: rule.every });
    case 'months':
      if (rule.every === 3) return t('repeat.quarter');
      return rule.every === 1 ? t('repeat.month') : t('repeat.months', { n: rule.every });
    case 'years':
      return rule.every === 1 ? t('repeat.year') : t('repeat.years', { n: rule.every });
  }
}

export function alertLabel(days: number): string {
  if (days === 0) return t('alert.0');
  if (days === 1) return t('alert.1');
  return t('alert.n', { n: days });
}

export function formatRupees(amount: number): string {
  // Indian digit grouping: 1,23,456
  try {
    return '₹' + amount.toLocaleString('en-IN', { maximumFractionDigits: 2 });
  } catch {
    return '₹' + amount;
  }
}

export function sameRepeat(a: RepeatRule, b: RepeatRule): boolean {
  if (a.kind !== b.kind) return false;
  if (a.kind === 'none') return true;
  return a.every === (b as { every: number }).every;
}
