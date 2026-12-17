/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { buildIcs, googleCalendarUrl, icsText, rrule } from '../src/lib/calendar-export.ts';
import type { Reminder } from '../src/lib/types.ts';

const base: Reminder = {
  id: 'abc',
  title: 'Car insurance, HDFC; renew',
  category: 'insurance',
  person: 'Amma',
  dueDate: '2027-01-31',
  repeat: { kind: 'years', every: 1 },
  alertDays: [7, 0],
  status: 'active',
  createdAt: '',
  updatedAt: '',
};

test('rrule maps repeats', () => {
  assert.equal(rrule({ kind: 'none' }), undefined);
  assert.equal(rrule({ kind: 'days', every: 14 }), 'FREQ=WEEKLY;INTERVAL=2');
  assert.equal(rrule({ kind: 'days', every: 3 }), 'FREQ=DAILY;INTERVAL=3');
  assert.equal(rrule({ kind: 'months', every: 6 }), 'FREQ=MONTHLY;INTERVAL=6');
});

test('google calendar link is an all-day event with recurrence', () => {
  const url = new URL(googleCalendarUrl(base));
  assert.equal(url.hostname, 'calendar.google.com');
  assert.equal(url.searchParams.get('dates'), '20270131/20270201');
  assert.equal(url.searchParams.get('recur'), 'RRULE:FREQ=YEARLY;INTERVAL=1');
  assert.match(url.searchParams.get('details') ?? '', /For: Amma/);
});

test('ics escapes text and includes alarms', () => {
  assert.equal(icsText('a,b;c\nd'), 'a\\,b\\;c\\nd');
  const ics = buildIcs([base, { ...base, id: 'done', status: 'done' }], new Date('2026-12-17T00:00:00Z'));
  assert.match(ics, /BEGIN:VCALENDAR/);
  assert.equal((ics.match(/BEGIN:VEVENT/g) ?? []).length, 1);
  assert.match(ics, /DTSTART;VALUE=DATE:20270131/);
  assert.match(ics, /TRIGGER:-P6DT15H/);
  assert.match(ics, /TRIGGER:PT9H/);
  assert.ok(ics.split('\r\n').every((l) => l.length <= 75));
});
