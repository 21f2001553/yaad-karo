/**
 * What the next 12 months will cost: every active reminder with an amount,
 * counted once for each time it falls due in the window (an overdue item
 * counts once, today). Pure, tested in tests/spend.test.ts.
 */
import { addYears } from './dates.ts';
import { nextOccurrence } from './reminders.ts';
import type { CategoryId, Reminder } from './types.ts';

export interface SpendSummary {
  total: number;
  /** Payments due in the window. */
  count: number;
  byCategory: { category: CategoryId; amount: number }[];
  /** 12 entries starting with this month: [YYYY-MM, amount]. */
  byMonth: { month: string; amount: number }[];
}

export function spendNextYear(reminders: Reminder[], todayDay: string): SpendSummary {
  const end = addYears(todayDay, 1);
  const cats = new Map<CategoryId, number>();
  const months = new Map<string, number>();
  const [y, m] = todayDay.split('-').map(Number);
  for (let i = 0; i < 12; i++) {
    const d = new Date(y, m - 1 + i, 1);
    months.set(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, 0);
  }
  let total = 0;
  let count = 0;
  for (const r of reminders) {
    if (r.status !== 'active' || !r.amount || r.amount <= 0) continue;
    let due: string | null = r.dueDate < todayDay ? todayDay : r.dueDate;
    let guard = 0;
    while (due && due < end && guard++ < 400) {
      total += r.amount;
      count++;
      cats.set(r.category, (cats.get(r.category) ?? 0) + r.amount);
      const key = due.slice(0, 7);
      if (months.has(key)) months.set(key, (months.get(key) ?? 0) + r.amount);
      due = nextOccurrence(due, r.repeat);
    }
  }
  return {
    total,
    count,
    byCategory: [...cats].map(([category, amount]) => ({ category, amount })).sort((a, b) => b.amount - a.amount),
    byMonth: [...months].map(([month, amount]) => ({ month, amount })),
  };
}
