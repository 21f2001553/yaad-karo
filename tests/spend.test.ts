/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { spendNextYear } from '../src/lib/spend.ts';
import type { Reminder } from '../src/lib/types.ts';

const r = (over: Partial<Reminder>): Reminder => ({
  id: Math.random().toString(),
  title: 'x',
  category: 'recharges',
  person: 'Me',
  dueDate: '2027-01-10',
  repeat: { kind: 'none' },
  alertDays: [0],
  status: 'active',
  createdAt: '',
  updatedAt: '',
  ...over,
});

test('counts every due date in the next 12 months', () => {
  const s = spendNextYear(
    [
      r({ amount: 299, repeat: { kind: 'months', every: 1 } }),
      r({ amount: 12000, category: 'insurance', repeat: { kind: 'years', every: 1 } }),
      r({ amount: 500, status: 'done' }),
      r({ category: 'pets' }),
    ],
    '2027-01-01',
  );
  assert.equal(s.count, 13);
  assert.equal(s.total, 299 * 12 + 12000);
  assert.equal(s.byCategory[0].category, 'insurance');
  assert.equal(s.byMonth.length, 12);
  assert.equal(s.byMonth[0].month, '2027-01');
  assert.equal(s.byMonth[0].amount, 12299);
});

test('overdue items count once, today', () => {
  const s = spendNextYear([r({ amount: 100, dueDate: '2026-11-01' })], '2027-01-01');
  assert.equal(s.total, 100);
  assert.equal(s.byMonth[0].amount, 100);
});
