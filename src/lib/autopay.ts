/**
 * Auto-debits (EMIs, SIPs, autopay subscriptions, standing instructions)
 * grouped by the bank account or card they come out of, so the person can
 * check the balance before the money goes. Pure, tested in tests/autopay.test.ts.
 */
import { addDays } from './dates.ts';
import { nextOccurrence } from './reminders.ts';
import type { Reminder } from './types.ts';

export interface AutoDebit {
  reminder: Reminder;
  /** The day it is debited, YYYY-MM-DD. Overdue items count as today. */
  date: string;
  amount: number;
}

export interface BankGroup {
  /** As the person typed it ("HDFC savings"), or '' when not set. */
  bank: string;
  total: number;
  /** The first debit: keep the total ready by this day. */
  firstDate: string;
  debits: AutoDebit[];
}

/** Trims, squeezes spaces and caps the label, so "hdfc  " and "HDFC" group together. */
export function cleanBank(label: string | undefined): string {
  return (label ?? '').replace(/\s+/g, ' ').trim().slice(0, 60);
}

const key = (bank: string) => bank.toLowerCase();

/** Every auto-debit in the next `days` days (default 30), grouped by bank, earliest bank first. */
export function autoDebitsByBank(reminders: Reminder[], todayDay: string, days = 30): BankGroup[] {
  const end = addDays(todayDay, days);
  const groups = new Map<string, BankGroup>();
  for (const r of reminders) {
    if (r.status !== 'active' || !r.autoPay) continue;
    const bank = cleanBank(r.payFrom);
    let due: string | null = r.dueDate < todayDay ? todayDay : r.dueDate;
    let guard = 0;
    while (due && due <= end && guard++ < 400) {
      const g = groups.get(key(bank)) ?? { bank, total: 0, firstDate: due, debits: [] };
      const amount = r.amount && r.amount > 0 ? r.amount : 0;
      g.debits.push({ reminder: r, date: due, amount });
      g.total += amount;
      if (due < g.firstDate) g.firstDate = due;
      groups.set(key(bank), g);
      due = nextOccurrence(due, r.repeat);
    }
  }
  const list = [...groups.values()];
  for (const g of list) g.debits.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : b.amount - a.amount));
  // Named banks first by their first debit; "bank not set" last.
  return list.sort((a, b) => (!a.bank !== !b.bank ? (a.bank ? -1 : 1) : a.firstDate < b.firstDate ? -1 : a.firstDate > b.firstDate ? 1 : b.total - a.total));
}

/** Bank labels used before, most used first, for quick picking in the form. */
export function knownBanks(reminders: Reminder[]): string[] {
  const counts = new Map<string, { label: string; n: number }>();
  for (const r of reminders) {
    const b = cleanBank(r.payFrom);
    if (!b) continue;
    const c = counts.get(key(b)) ?? { label: b, n: 0 };
    c.n++;
    counts.set(key(b), c);
  }
  return [...counts.values()].sort((a, b) => b.n - a.n).map((c) => c.label);
}

/** Looks like a full account or card number (9+ digits in a row, spaces allowed): we never want to store one. */
export function looksLikeFullNumber(label: string): boolean {
  return /\d{9,}/.test(label.replace(/[\s-]/g, ''));
}
