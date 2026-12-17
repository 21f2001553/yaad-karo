import assert from 'node:assert/strict';
import { test } from 'node:test';

import { fingerprint, mergeById } from '../src/lib/backup-merge.ts';

test('keeps items from both sides', () => {
  const out = mergeById([{ id: 'a', updatedAt: '2026-01-01' }], [{ id: 'b', updatedAt: '2026-01-01' }]);
  assert.deepEqual(out.map((x) => x.id).sort(), ['a', 'b']);
});

test('the newer copy of the same item wins', () => {
  const local = [{ id: 'a', updatedAt: '2026-02-01', v: 'local' }];
  const backup = [{ id: 'a', updatedAt: '2026-03-01', v: 'backup' }];
  assert.equal(mergeById(local, backup)[0].v, 'backup');
  assert.equal(mergeById(backup, local)[0].v, 'backup');
});

test('fingerprint changes with content', () => {
  assert.equal(fingerprint([1, 2]), fingerprint([1, 2]));
  assert.notEqual(fingerprint([1, 2]), fingerprint([1, 3]));
});
