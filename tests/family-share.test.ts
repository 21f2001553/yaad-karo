/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { accessKey, decryptJson, encryptJson, newInvite } from '../src/lib/family-crypto.ts';
import { fromShared, inviteLink, mergeShared, parseDoc, parseInvite, toShared, type SharedDoc } from '../src/lib/family-share.ts';
import type { FamilyMember } from '../src/lib/family.ts';
import type { Reminder } from '../src/lib/types.ts';

const rem = (id: string, updatedAt: string, person = 'Me', title = id): Reminder => ({
  id,
  title,
  category: 'insurance',
  person,
  dueDate: '2027-01-10',
  repeat: { kind: 'years', every: 1 },
  alertDays: [7, 0],
  status: 'active',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt,
});
const mem = (id: string, name: string, relation: FamilyMember['relation'] = 'other', updatedAt?: string): FamilyMember => ({
  id,
  name,
  relation,
  color: '#0F766E',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt,
});
const doc = (over: Partial<SharedDoc>): SharedDoc => ({ v: 1, name: 'Tallam family', reminders: [], members: [], deleted: {}, ...over });
const now = new Date('2026-12-17T08:00:00.000Z');

test('invite links round-trip and reject junk', () => {
  const inv = newInvite();
  assert.equal(inv.id.length, 22);
  assert.equal(inv.secret.length, 43);
  const link = inviteLink('https://21f2001553.github.io/yaad-karo/', inv);
  assert.ok(link.startsWith('https://21f2001553.github.io/yaad-karo/join#'));
  assert.deepEqual(parseInvite(link), inv);
  assert.deepEqual(parseInvite(`${inv.id}.${inv.secret}`), inv);
  assert.equal(parseInvite('https://example.com/join#abc.def'), null);
});

test('encryption round-trips, and the server key is not the secret', async () => {
  const { secret } = newInvite();
  const data = await encryptJson(secret, { hello: 'नमस्ते' });
  assert.ok(!data.includes('hello'));
  assert.deepEqual(await decryptJson(secret, data), { hello: 'नमस्ते' });
  await assert.rejects(decryptJson(newInvite().secret, data));
  const key = await accessKey(secret);
  assert.equal(key.length, 43);
  assert.notEqual(key, secret);
});

test('"Me" is written as the real name and read back as Me', () => {
  const shared = toShared([rem('a', 't1')], [mem('m1', 'Me', 'self')], 'Sri');
  assert.equal(shared.reminders[0].person, 'Sri');
  assert.equal(shared.members[0].name, 'Sri');
  assert.equal(shared.members[0].relation, 'other');
  const back = fromShared(doc(shared), 'Sri');
  assert.equal(back.reminders[0].person, 'Me');
  assert.equal(back.members[0].relation, 'self');
  // Someone else's view: Sri stays Sri.
  assert.equal(fromShared(doc(shared), 'Priya').reminders[0].person, 'Sri');
});

test('merge keeps the newest edit, adds new items and applies deletions', () => {
  const remote = doc({
    reminders: [rem('a', '2026-12-01T00:00:00Z', 'Sri', 'old title'), rem('b', '2026-12-01T00:00:00Z'), rem('c', '2026-12-01T00:00:00Z')],
    deleted: { gone: '2026-12-10T00:00:00Z' },
  });
  const local = {
    reminders: [rem('a', '2026-12-05T00:00:00Z', 'Sri', 'new title'), rem('c', '2026-12-01T00:00:00Z'), rem('gone', '2026-12-01T00:00:00Z'), rem('mine', '2026-12-06T00:00:00Z')],
    members: [],
  };
  // This device had a, b, c and gone at its last sync; b was deleted here since.
  const merged = mergeShared(local, remote, ['a', 'b', 'c', 'gone'], now);
  const ids = merged.reminders.map((r) => r.id).sort();
  assert.deepEqual(ids, ['a', 'c', 'mine']);
  assert.equal(merged.reminders.find((r) => r.id === 'a')?.title, 'new title');
  assert.ok(merged.deleted.b);
  assert.ok(merged.deleted.gone);
});

test('the same person added on two phones appears once', () => {
  const merged = mergeShared(
    { reminders: [], members: [mem('x1', 'Amma', 'parent', '2026-12-02T00:00:00Z')] },
    doc({ members: [mem('x2', 'amma', 'parent', '2026-12-01T00:00:00Z')] }),
    [],
    now,
  );
  assert.equal(merged.members.length, 1);
  assert.equal(merged.members[0].id, 'x1');
});

test('old tombstones are dropped and bad documents are rejected', () => {
  const merged = mergeShared({ reminders: [], members: [] }, doc({ deleted: { old: '2025-01-01T00:00:00Z' } }), [], now);
  assert.deepEqual(merged.deleted, {});
  assert.equal(parseDoc({ v: 2 }), null);
  const parsed = parseDoc({ v: 1, name: 'X', reminders: [{ id: 'bad' }, rem('ok', 't')], members: 'nope', deleted: { a: 1 } });
  assert.equal(parsed?.reminders.length, 1);
  assert.deepEqual(parsed?.members, []);
  assert.deepEqual(parsed?.deleted, {});
});
