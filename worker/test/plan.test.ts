/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { alertsForToday, digestHtml, digestSubject, isEmail, sanitizeReminders, todayInIndia } from '../src/plan.ts';

const r = (id: string, due: string, days = [7, 1, 0]) => ({ id, title: id, person: 'Me', due_date: due, alert_days: days });

test('today in India rolls over at 18:30 UTC', () => {
  assert.equal(todayInIndia(new Date('2026-12-17T18:29:00Z')), '2026-12-17');
  assert.equal(todayInIndia(new Date('2026-12-17T18:31:00Z')), '2026-12-18');
});

test('alerts fire on alert days and for 3 overdue days', () => {
  const list = [r('a', '2026-12-24'), r('b', '2026-12-18'), r('c', '2026-12-17'), r('d', '2026-12-15'), r('e', '2026-12-10'), r('f', '2026-12-20')];
  const due = alertsForToday(list, '2026-12-17', () => false);
  assert.deepEqual(
    due.map((a) => [a.reminder.id, a.daysLeft]),
    [['d', -2], ['c', 0], ['b', 1], ['a', 7]],
  );
});

test('already-sent alerts are skipped', () => {
  const due = alertsForToday([r('a', '2026-12-17')], '2026-12-17', (x, d) => x.id === 'a' && d === 0);
  assert.equal(due.length, 0);
});

test('sanitize drops bad rows, done items and extra fields', () => {
  const out = sanitizeReminders([
    { id: '1', title: 'Car insurance', dueDate: '2027-01-01', alertDays: [30, 7, -1, 'x'], person: 'Me', amount: 5000, notes: 'secret' },
    { id: '2', title: 'Done', dueDate: '2027-01-01', status: 'done' },
    { id: '3', title: 'Bad date', dueDate: '01/01/2027' },
    null,
  ]);
  assert.equal(out.length, 1);
  assert.deepEqual(out[0], { id: '1', title: 'Car insurance', person: 'Me', due_date: '2027-01-01', alert_days: [30, 7] });
});

test('email html escapes titles and has an unsubscribe link', () => {
  const alerts = [{ reminder: r('<b>x</b>', '2026-12-17'), daysLeft: 0 }];
  const html = digestHtml(alerts, 'https://app', 'https://api/unsub');
  assert.ok(html.includes('&lt;b&gt;x&lt;/b&gt;'));
  assert.ok(html.includes('https://api/unsub'));
  assert.match(digestSubject(alerts), /due today/);
});

test('email validation', () => {
  assert.ok(isEmail('sri@example.com'));
  assert.ok(!isEmail('not-an-email'));
});
