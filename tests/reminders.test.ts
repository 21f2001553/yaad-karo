/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { addMonths, daysBetween, isValidDay, monthGrid } from '../src/lib/dates.ts';
import { planAlerts, plannedAlertsFor, renew, urgencyOf } from '../src/lib/reminders.ts';
import type { Reminder } from '../src/lib/types.ts';

const base: Reminder = {
  id: 'r1',
  title: 'Bike insurance',
  category: 'insurance',
  person: 'Me',
  dueDate: '2026-12-20',
  repeat: { kind: 'years', every: 1 },
  alertDays: [30, 7, 1, 0],
  status: 'active',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

test('addMonths clamps to month end', () => {
  assert.equal(addMonths('2026-01-31', 1), '2026-02-28');
  assert.equal(addMonths('2028-01-31', 1), '2028-02-29');
  assert.equal(addMonths('2026-03-15', 11), '2027-02-15');
});

test('daysBetween and validation', () => {
  assert.equal(daysBetween('2026-12-17', '2026-12-20'), 3);
  assert.equal(daysBetween('2026-12-20', '2026-12-17'), -3);
  assert.ok(isValidDay('2026-02-28'));
  assert.ok(!isValidDay('2026-02-30'));
});

test('monthGrid starts on Sunday and has 42 cells', () => {
  const g = monthGrid(2026, 11); // Dec 2026 starts on a Tuesday
  assert.equal(g.length, 42);
  assert.equal(g[0], '2026-11-29');
  assert.equal(g[2], '2026-12-01');
});

test('urgency buckets', () => {
  assert.equal(urgencyOf({ ...base, dueDate: '2026-12-16' }, '2026-12-17'), 'overdue');
  assert.equal(urgencyOf({ ...base, dueDate: '2026-12-17' }, '2026-12-17'), 'week');
  assert.equal(urgencyOf({ ...base, dueDate: '2027-01-10' }, '2026-12-17'), 'month');
  assert.equal(urgencyOf({ ...base, dueDate: '2027-03-10' }, '2026-12-17'), 'later');
  assert.equal(urgencyOf({ ...base, status: 'done' }, '2026-12-17'), 'done');
});

test('renew rolls a repeating reminder forward past today', () => {
  const r = renew({ ...base, dueDate: '2026-12-10', repeat: { kind: 'days', every: 28 } }, '2026-12-17', 'now');
  assert.equal(r.dueDate, '2027-01-07');
  assert.equal(r.status, 'active');
  const late = renew({ ...base, dueDate: '2026-10-01', repeat: { kind: 'days', every: 28 } }, '2026-12-17', 'now');
  assert.equal(late.dueDate, '2026-12-24');
});

test('renew marks a one-time reminder done', () => {
  const r = renew({ ...base, repeat: { kind: 'none' } }, '2026-12-17', 'now');
  assert.equal(r.status, 'done');
  assert.equal(r.dueDate, base.dueDate);
});

test('planned alerts skip the past and include overdue nags', () => {
  const now = new Date(2026, 11, 17, 10, 0); // 17 Dec 2026, 10:00
  const alerts = plannedAlertsFor(base, now);
  const days = alerts.map((a) => a.daysLeft);
  // 30 and 7 days before are already past; 1 day before (19th), on the day, then 3 nags.
  assert.deepEqual(days, [1, 0, -1, -2, -3]);
  assert.equal(alerts[0].fireAt.getDate(), 19);
  assert.equal(alerts[0].fireAt.getHours(), 9);
});

test('planAlerts caps the total', () => {
  const many = Array.from({ length: 30 }, (_, i) => ({ ...base, id: `r${i}` }));
  assert.equal(planAlerts(many, new Date(2026, 10, 1), 60).length, 60);
  assert.equal(planAlerts([{ ...base, status: 'done' }], new Date(2026, 10, 1)).length, 0);
});
