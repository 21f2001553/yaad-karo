/**
 * Family sharing: keeps this device's reminders and family in step with one
 * shared, end-to-end encrypted list that the whole family can edit.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import { APP_URL } from '@/config';
import { deleteSpace, familyApiAvailable, getSpace, putSpace } from '@/lib/family-api';
import { accessKey, decryptJson, encryptJson, familyCryptoAvailable, newInvite } from '@/lib/family-crypto';
import { fingerprint, fromShared, inviteLink, mergeShared, parseDoc, toShared, type Invite, type SharedDoc } from '@/lib/family-share';
import { useFamily } from './family-context';
import { useReminders } from './reminders-context';

const KEY = 'yaadkaro:family-share';
const POLL_MS = 30_000;

interface ShareState extends Invite {
  familyName: string;
  myName: string;
  version: number;
  baseIds: string[];
}

export type SyncStatus = 'idle' | 'syncing' | 'ok' | 'offline' | 'error' | 'deleted';

interface FamilyShareApi {
  available: boolean;
  ready: boolean;
  share: ShareState | null;
  status: SyncStatus;
  lastSynced?: Date;
  inviteUrl?: string;
  create(familyName: string, myName: string): Promise<void>;
  /** Reads an invite without joining: the family's name and how much is in it. */
  preview(invite: Invite): Promise<{ name: string; reminders: number; members: number }>;
  join(invite: Invite, myName: string): Promise<void>;
  syncNow(): Promise<void>;
  /** Stops sharing on this device. Everything stays on this device. */
  leave(): Promise<void>;
  /** Deletes the shared copy for everyone. Each device keeps its own copy. */
  deleteForEveryone(): Promise<void>;
}

const Ctx = createContext<FamilyShareApi | null>(null);

async function fetchDoc(invite: Invite, key: string): Promise<{ version: number; doc: SharedDoc } | null> {
  const remote = await getSpace(invite.id, key);
  if (!remote) return null;
  const doc = parseDoc(await decryptJson(invite.secret, remote.data));
  if (!doc) throw new Error('This family list could not be read.');
  return { version: remote.version, doc };
}

export function FamilyShareProvider({ children }: { children: ReactNode }) {
  const reminders = useReminders();
  const family = useFamily();
  const [share, setShare] = useState<ShareState | null>(null);
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState<SyncStatus>('idle');
  const [lastSynced, setLastSynced] = useState<Date | undefined>(undefined);

  const shareRef = useRef<ShareState | null>(null);
  const localRef = useRef({ reminders: reminders.reminders, members: family.members });
  const replaceRef = useRef({ reminders: reminders.replaceAll, members: family.replaceAll });
  useEffect(() => {
    localRef.current = { reminders: reminders.reminders, members: family.members };
    replaceRef.current = { reminders: reminders.replaceAll, members: family.replaceAll };
  }, [reminders.reminders, family.members, reminders.replaceAll, family.replaceAll]);
  const running = useRef<Promise<void> | null>(null);
  const again = useRef(false);

  const available = familyApiAvailable && familyCryptoAvailable;

  const save = useCallback(async (next: ShareState | null) => {
    shareRef.current = next;
    setShare(next);
    if (next) await AsyncStorage.setItem(KEY, JSON.stringify(next));
    else await AsyncStorage.removeItem(KEY);
  }, []);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!raw) return;
        const s = JSON.parse(raw) as ShareState;
        shareRef.current = s;
        setShare(s);
      })
      .catch(() => undefined)
      .finally(() => setReady(true));
  }, []);

  /** One round: fetch, merge, upload if needed, apply here. Retries on a write clash. */
  const runSync = useCallback(async () => {
    const s = shareRef.current;
    if (!s || !available) return;
    setStatus('syncing');
    try {
      const key = await accessKey(s.secret);
      for (let attempt = 0; attempt < 4; attempt++) {
        const current = shareRef.current;
        if (!current || current.id !== s.id) return;
        const remote = await fetchDoc(current, key);
        if (!remote) {
          setStatus('deleted');
          return;
        }
        const local = toShared(localRef.current.reminders, localRef.current.members, current.myName);
        const merged = mergeShared(local, remote.doc, current.baseIds, new Date());
        let version = remote.version;
        const changed = fingerprint(merged) !== fingerprint(remote.doc) || Object.keys(merged.deleted).length !== Object.keys(remote.doc.deleted).length;
        if (changed) {
          const put = await putSpace(current.id, key, remote.version, await encryptJson(current.secret, merged));
          if (!put.ok) continue; // someone else saved first: merge again
          version = put.version;
        }
        const mine = fromShared(merged, current.myName);
        if (fingerprint(mine) !== fingerprint(localRef.current)) {
          replaceRef.current.reminders(mine.reminders);
          replaceRef.current.members(mine.members);
        }
        await save({
          ...current,
          familyName: merged.name,
          version,
          baseIds: [...merged.reminders, ...merged.members].map((x) => x.id),
        });
        setLastSynced(new Date());
        setStatus('ok');
        return;
      }
      setStatus('error');
    } catch (err) {
      setStatus((err as Error).message === 'offline' ? 'offline' : 'error');
    }
  }, [available, save]);

  /** Runs a sync, or queues one more if a sync is already running. */
  const syncNow = useCallback(async () => {
    if (running.current) {
      again.current = true;
      return running.current;
    }
    const loop = async () => {
      do {
        again.current = false;
        await runSync();
      } while (again.current);
    };
    running.current = loop().finally(() => {
      running.current = null;
    });
    return running.current;
  }, [runSync]);

  // Sync a moment after any change here.
  useEffect(() => {
    if (!ready || !share || !reminders.ready || !family.ready) return;
    const timer = setTimeout(() => void syncNow(), 1500);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- share.id, not the whole share, starts syncing
  }, [reminders.reminders, family.members, ready, share?.id, reminders.ready, family.ready, syncNow]);

  // And regularly while the app is open, and when it comes back to the front.
  useEffect(() => {
    if (!share?.id) return;
    const timer = setInterval(() => void syncNow(), POLL_MS);
    const sub = AppState.addEventListener('change', (st) => {
      if (st === 'active') void syncNow();
    });
    return () => {
      clearInterval(timer);
      sub.remove();
    };
  }, [share?.id, syncNow]);

  const create = useCallback(
    async (familyName: string, myName: string) => {
      const invite = newInvite();
      const key = await accessKey(invite.secret);
      const local = toShared(localRef.current.reminders, localRef.current.members, myName.trim());
      const doc: SharedDoc = { v: 1, name: familyName.trim() || 'Our family', ...local, deleted: {} };
      const put = await putSpace(invite.id, key, 0, await encryptJson(invite.secret, doc));
      if (!put.ok) throw new Error('Could not create the family list. Please try again.');
      await save({
        ...invite,
        familyName: doc.name,
        myName: myName.trim(),
        version: put.version,
        baseIds: [...doc.reminders, ...doc.members].map((x) => x.id),
      });
      setLastSynced(new Date());
      setStatus('ok');
    },
    [save],
  );

  const preview = useCallback(async (invite: Invite) => {
    const remote = await fetchDoc(invite, await accessKey(invite.secret));
    if (!remote) throw new Error('This family list was deleted.');
    return { name: remote.doc.name, reminders: remote.doc.reminders.length, members: remote.doc.members.length };
  }, []);

  const join = useCallback(
    async (invite: Invite, myName: string) => {
      // baseIds start empty, so everything on this device is added to the family list.
      await save({ ...invite, familyName: '', myName: myName.trim(), version: 0, baseIds: [] });
      await syncNow();
    },
    [save, syncNow],
  );

  const leave = useCallback(async () => {
    await save(null);
    setStatus('idle');
  }, [save]);

  const deleteForEveryone = useCallback(async () => {
    const s = shareRef.current;
    if (s) await deleteSpace(s.id, await accessKey(s.secret));
    await save(null);
    setStatus('idle');
  }, [save]);

  const api = useMemo<FamilyShareApi>(
    () => ({
      available,
      ready,
      share,
      status,
      lastSynced,
      inviteUrl: share ? inviteLink(APP_URL, share) : undefined,
      create,
      preview,
      join,
      syncNow,
      leave,
      deleteForEveryone,
    }),
    [available, ready, share, status, lastSynced, create, preview, join, syncNow, leave, deleteForEveryone],
  );
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useFamilyShare(): FamilyShareApi {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useFamilyShare must be used inside FamilyShareProvider');
  return ctx;
}
