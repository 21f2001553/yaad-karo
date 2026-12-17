/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { alertsForToday, clean, digestHtml, digestSubject, generateOtp, hashOtp, isEmail, otpHtml, sanitizeInterest, sanitizeReminders, todayInIndia } from '../src/plan.ts';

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

test('codes are 6 digits and hashes depend on the email', async () => {
  for (let i = 0; i < 50; i++) assert.match(generateOtp(), /^\d{6}$/);
  assert.equal(generateOtp(() => new Uint32Array([42])), '000042');
  const a = await hashOtp('A@x.com', '123456');
  assert.equal(a, await hashOtp('a@x.com ', '123456'));
  assert.notEqual(a, await hashOtp('b@x.com', '123456'));
  assert.match(otpHtml('123456'), /123456/);
});

test('premium interest keeps only clean fields', () => {
  assert.equal(sanitizeInterest({ email: 'bad' }), null);
  assert.deepEqual(sanitizeInterest({ email: ' Me@X.com ', phone: '+91 98765-43210', rhythm: 'weekly' }), {
    email: 'me@x.com',
    phone: '919876543210',
    rhythm: 'weekly',
  });
  assert.deepEqual(sanitizeInterest({ email: 'me@x.com', phone: '12', rhythm: 'hourly' }), { email: 'me@x.com', phone: null, rhythm: null });
});

test('emails with markup are rejected and text is cleaned', () => {
  assert.equal(isEmail('<b>x</b>@x.com'), false);
  assert.equal(isEmail('a"b@x.com'), false);
  assert.equal(isEmail('amma.k+bills@gmail.com'), true);
  assert.equal(clean('Car\r\nBcc: x@y.com', 120), 'Car  Bcc: x@y.com');
  const [r] = sanitizeReminders([{ id: 'a', title: 'T\u0000\nx', dueDate: '2026-12-20', alertDays: [0] }]);
  assert.equal(r.title, 'T  x');
});
