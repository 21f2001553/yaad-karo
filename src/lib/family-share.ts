/**
 * Family sharing, the pure parts: the invite link format, how a device's
 * own "Me" is written in the shared list, and the merge of two copies.
 *
 * The shared list is one document. Each device keeps the ids it saw at its
 * last sync, so anything missing since then was deleted here and becomes a
 * tombstone; tombstones from other devices delete things here. For the rest,
 * the newest `updatedAt` wins.
 */
import type { FamilyMember } from './family.ts';
import type { Reminder } from './types.ts';
import { validMembers, validReminders } from './validate.ts';

export interface SharedDoc {
  v: 1;
  /** Shown to people who open an invite, e.g. "Tallam family". */
  name: string;
  reminders: Reminder[];
  members: FamilyMember[];
  /** id -> when it was deleted. */
  deleted: Record<string, string>;
}

export interface Invite {
  id: string;
  secret: string;
}

const ID = /^[A-Za-z0-9_-]{22}$/;
const SECRET = /^[A-Za-z0-9_-]{43}$/;
const TOMBSTONE_DAYS = 180;

export function inviteLink(appUrl: string, invite: Invite): string {
  return `${appUrl.replace(/\/?$/, '/')}join#${invite.id}.${invite.secret}`;
}

/** Accepts a full invite link, or just the part after #. */
export function parseInvite(text: string): Invite | null {
  const hash = text.trim().split('#').pop() ?? '';
  const [id, secret] = hash.split('.');
  return id && secret && ID.test(id) && SECRET.test(secret) ? { id, secret } : null;
}

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
const stamp = (x: { updatedAt?: string; createdAt?: string }) => x.updatedAt || x.createdAt || '';

/** Local -> shared: "Me" becomes the person's real name, so others see who it is. */
export function toShared(reminders: Reminder[], members: FamilyMember[], myName: string) {
  return {
    reminders: reminders.map((r) => (same(r.person, 'Me') ? { ...r, person: myName } : r)),
    members: members.map((m) => (m.relation === 'self' || same(m.name, 'Me') ? { ...m, name: myName, relation: 'other' as const } : m)),
  };
}

/** Shared -> local: the person's own name shows as "Me" again. */
export function fromShared(doc: SharedDoc, myName: string) {
  return {
    reminders: doc.reminders.map((r) => (same(r.person, myName) ? { ...r, person: 'Me' } : r)),
    members: doc.members.map((m) => (same(m.name, myName) ? { ...m, name: 'Me', relation: 'self' as const } : m)),
  };
}

function mergeById<T extends { id: string; updatedAt?: string; createdAt?: string }>(local: T[], remote: T[], deleted: Record<string, string>): T[] {
  const out = new Map<string, T>();
  for (const item of [...remote, ...local]) {
    if (deleted[item.id]) continue;
    const prev = out.get(item.id);
    if (!prev || stamp(item) > stamp(prev)) out.set(item.id, item);
  }
  return [...out.values()];
}

/** Two devices may each have added "Amma": keep one, the most recently changed. */
function dedupeMembers(members: FamilyMember[]): FamilyMember[] {
  const byName = new Map<string, FamilyMember>();
  for (const m of members) {
    const key = m.name.trim().toLowerCase();
    const prev = byName.get(key);
    if (!prev || stamp(m) > stamp(prev)) byName.set(key, m);
  }
  return [...byName.values()];
}

/**
 * Merges this device's list (already in shared form) into the shared copy.
 * `baseIds` are the ids this device had right after its last sync.
 */
export function mergeShared(
  local: { reminders: Reminder[]; members: FamilyMember[] },
  remote: SharedDoc,
  baseIds: string[],
  now: Date,
): SharedDoc {
  const nowIso = now.toISOString();
  const cutoff = new Date(now.getTime() - TOMBSTONE_DAYS * 86400000).toISOString();
  const deleted: Record<string, string> = {};
  for (const [id, at] of Object.entries(remote.deleted ?? {})) if (at > cutoff) deleted[id] = at;
  const localIds = new Set([...local.reminders, ...local.members].map((x) => x.id));
  for (const id of baseIds) if (!localIds.has(id)) deleted[id] ??= nowIso;
  return {
    v: 1,
    name: remote.name,
    reminders: mergeById(local.reminders, remote.reminders, deleted),
    members: dedupeMembers(mergeById(local.members, remote.members, deleted)),
    deleted,
  };
}

/** Checks a decrypted document before it is trusted. */
export function parseDoc(input: unknown): SharedDoc | null {
  if (!input || typeof input !== 'object') return null;
  const x = input as Record<string, unknown>;
  if (x.v !== 1) return null;
  const deleted: Record<string, string> = {};
  if (x.deleted && typeof x.deleted === 'object') {
    for (const [k, v] of Object.entries(x.deleted as Record<string, unknown>)) if (typeof v === 'string' && k.length <= 80) deleted[k] = v;
  }
  return {
    v: 1,
    name: typeof x.name === 'string' ? x.name.slice(0, 60) : 'Family',
    reminders: validReminders(x.reminders),
    members: validMembers(x.members),
    deleted,
  };
}

/** A stable fingerprint, to tell whether anything actually changed. */
export function fingerprint(items: { reminders: Reminder[]; members: FamilyMember[] }): string {
  const sort = <T extends { id: string }>(a: T[]) => [...a].sort((p, q) => (p.id < q.id ? -1 : 1));
  return JSON.stringify([sort(items.reminders), sort(items.members)]);
}
