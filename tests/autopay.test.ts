/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { autoDebitsByBank, cleanBank, knownBanks, looksLikeFullNumber } from '../src/lib/autopay.ts';
import type { Reminder } from '../src/lib/types.ts';

const r = (over: Partial<Reminder>): Reminder => ({
  id: Math.random().toString(36).slice(2),
  title: 'EMI',
  category: 'loans',
  person: 'Me',
  dueDate: '2026-12-20',
  repeat: { kind: 'months', every: 1 },
  alertDays: [1],
  status: 'active',
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
  ...over,
});

test('auto-debits group by bank, ignoring case and spaces, earliest bank first', () => {
  const groups = autoDebitsByBank(
    [
      r({ title: 'Home loan', amount: 30000, autoPay: true, payFrom: 'HDFC savings', dueDate: '2026-12-25' }),
      r({ title: 'SIP', amount: 5000, autoPay: true, payFrom: ' hdfc  savings ', dueDate: '2026-12-22' }),
      r({ title: 'Netflix', amount: 649, autoPay: true, payFrom: 'ICICI card', dueDate: '2026-12-19' }),
      r({ title: 'Gym', amount: 1000, autoPay: true, dueDate: '2026-12-18' }),
      r({ title: 'Manual bill', amount: 900, dueDate: '2026-12-18' }),
      r({ title: 'Done EMI', amount: 900, autoPay: true, payFrom: 'SBI', status: 'done' }),
    ],
    '2026-12-17',
  );
  assert.deepEqual(groups.map((g) => g.bank), ['ICICI card', 'HDFC savings', '']);
  const hdfc = groups[1];
  assert.equal(hdfc.total, 35000);
  assert.equal(hdfc.firstDate, '2026-12-22');
  assert.deepEqual(hdfc.debits.map((d) => d.reminder.title), ['SIP', 'Home loan']);
});

test('weekly auto-debits count every time in the window; overdue counts as today', () => {
  const [g] = autoDebitsByBank([r({ amount: 100, autoPay: true, payFrom: 'SBI', dueDate: '2026-12-10', repeat: { kind: 'days', every: 7 } })], '2026-12-17', 30);
  assert.equal(g.firstDate, '2026-12-17');
  assert.equal(g.debits.length, 5); // 17, 24, 31 Dec, 7, 14 Jan
  assert.equal(g.total, 500);
});

test('bank helpers', () => {
  assert.equal(cleanBank('  SBI   ••1234 '), 'SBI ••1234');
  assert.deepEqual(knownBanks([r({ payFrom: 'SBI' }), r({ payFrom: 'HDFC' }), r({ payFrom: 'hdfc' })]), ['HDFC', 'SBI']);
  assert.equal(looksLikeFullNumber('HDFC 50100123456789'), true);
  assert.equal(looksLikeFullNumber('4111 1111 1111 1111'), true);
  assert.equal(looksLikeFullNumber('SBI ••1234'), false);
});
