/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { guessRelation, initials, isEmail, whatsappNumber, remindersFor, sortMembers, unlistedPeople, type FamilyMember } from '../src/lib/family.ts';
import type { Reminder } from '../src/lib/types.ts';

const r = (id: string, person: string): Reminder => ({
  id,
  title: 'x',
  category: 'custom',
  person,
  dueDate: '2026-12-20',
  repeat: { kind: 'none' },
  alertDays: [0],
  status: 'active',
  createdAt: '',
  updatedAt: '',
});

const m = (name: string, relation: FamilyMember['relation']): FamilyMember => ({ id: name, name, relation, color: '#000', createdAt: '' });

test('guessRelation knows common Indian names for family', () => {
  assert.equal(guessRelation('Me'), 'self');
  assert.equal(guessRelation('Amma'), 'parent');
  assert.equal(guessRelation('car'), 'vehicle');
  assert.equal(guessRelation('Bruno'), 'pet');
  assert.equal(guessRelation('Ravi'), 'other');
});

test('unlistedPeople skips members case-insensitively and sorts by use', () => {
  const list = [r('1', 'Amma'), r('2', 'car'), r('3', 'Car'), r('4', 'me')];
  assert.deepEqual(unlistedPeople([m('Me', 'self')], list), ['car', 'Amma']);
  assert.equal(remindersFor('CAR', list).length, 2);
});

test('sortMembers puts self first and initials are short', () => {
  const sorted = sortMembers([m('Bruno', 'pet'), m('Amma', 'parent'), m('Me', 'self')]);
  assert.deepEqual(sorted.map((x) => x.name), ['Me', 'Amma', 'Bruno']);
  assert.equal(initials('Sri Devi'), 'SD');
  assert.equal(initials(''), '?');
});

test('whatsappNumber normalises Indian mobiles', () => {
  assert.equal(whatsappNumber('98765 43210'), '919876543210');
  assert.equal(whatsappNumber('+91-98765-43210'), '919876543210');
  assert.equal(whatsappNumber('09876543210'), '919876543210');
  assert.equal(whatsappNumber('12345'), null);
  assert.equal(isEmail('amma@gmail.com'), true);
  assert.equal(isEmail('amma@'), false);
});
