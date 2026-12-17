/**
 * Automatic Google Drive backup on the website. After someone signs in with
 * Google, every change is saved to the private app folder in their own Drive,
 * a few seconds later. Signing in on a new browser joins that browser's
 * reminders with the backup, so nothing is lost on either side.
 *
 * Google tokens last about an hour and a new one needs a tap, because browsers
 * block popups that no tap started. When the token has run out, the change
 * waits and the app shows a "tap to save" banner.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useSyncExternalStore } from 'react';

import { fingerprint, mergeById } from '@/lib/backup-merge';
import { NeedsTapError, backupToDrive, driveBackupAvailable, restoreFromDrive } from '@/lib/drive-backup';
import type { FamilyMember } from '@/lib/family';
import type { Reminder } from '@/lib/types';
import { useAccount } from './account-context';
import { useFamily } from './family-context';
import { useReminders } from './reminders-context';

export const LAST_BACKUP_KEY = 'yaadkaro:last-drive-backup';
/** The Google email whose Drive this browser backs up to. */
const LINKED_KEY = 'yaadkaro:drive-linked';
const HASH_KEY = 'yaadkaro:drive-hash';

export type DriveSyncStatus = 'idle' | 'saving' | 'saved' | 'pending' | 'error';

interface SyncState {
  status: DriveSyncStatus;
  linked: string | null;
  last: string | null;
}

let state: SyncState = { status: 'idle', linked: null, last: null };
const listeners = new Set<() => void>();

function set(patch: Partial<SyncState>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

Promise.all([AsyncStorage.getItem(LINKED_KEY), AsyncStorage.getItem(LAST_BACKUP_KEY)])
  .then(([linked, last]) => set({ linked, last }))
  .catch(() => undefined);

export function useDriveSync(): SyncState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => state,
  );
}

async function save(reminders: Reminder[], family: FamilyMember[], silent: boolean) {
  set({ status: 'saving' });
  try {
    const at = await backupToDrive(reminders, family, silent);
    await AsyncStorage.multiSet([
      [LAST_BACKUP_KEY, at],
      [HASH_KEY, fingerprint({ reminders, family })],
    ]);
    set({ status: 'saved', last: at });
  } catch (e) {
    set({ status: e instanceof NeedsTapError ? 'pending' : 'error' });
    throw e;
  }
}

interface Lists {
  reminders: Reminder[];
  replaceReminders(list: Reminder[]): void;
  family: FamilyMember[];
  replaceFamily(list: FamilyMember[]): void;
}

/**
 * Joins this browser with the Drive backup of `email`, then turns automatic
 * backup on. Silent means no popup: use it right after Google sign-in, when
 * the token is fresh. Returns how many reminders came from the backup and how
 * many family members there are now.
 */
export async function linkDrive(lists: Lists, email: string, silent: boolean): Promise<{ added: number; family: number }> {
  const backup = await restoreFromDrive(silent);
  let reminders = lists.reminders;
  let family = lists.family;
  if (backup) {
    reminders = mergeById(lists.reminders, backup.reminders);
    family = mergeById(lists.family, backup.family ?? []);
    if (reminders.length !== lists.reminders.length || backup.reminders.length > 0) lists.replaceReminders(reminders);
    if (family.length !== lists.family.length) lists.replaceFamily(family);
  }
  await AsyncStorage.setItem(LINKED_KEY, email);
  set({ linked: email });
  await save(reminders, family, silent);
  return { added: reminders.length - lists.reminders.length, family: family.length };
}

/** Saves now, from a tap, opening Google's popup if the token ran out. */
export function saveNow(reminders: Reminder[], family: FamilyMember[]): Promise<void> {
  return save(reminders, family, false);
}

/** Mounted once in the layout: backs up a few seconds after each change. */
export function DriveAutoBackup() {
  const { account, ready: accountReady } = useAccount();
  const { reminders, ready } = useReminders();
  const family = useFamily();
  const { linked } = useDriveSync();
  const on = driveBackupAvailable && account?.provider === 'google' && !!linked && linked === account.email;

  // A different account, or signing out, stops backups to the old Drive.
  useEffect(() => {
    if (!accountReady || !linked) return;
    if (!account || account.email !== linked) {
      AsyncStorage.multiRemove([LINKED_KEY, HASH_KEY]).catch(() => undefined);
      set({ linked: null, status: 'idle' });
    }
  }, [account, accountReady, linked]);

  useEffect(() => {
    if (!on || !ready || !family.ready) return;
    // Never replace a backup with an empty list, for example on a fresh browser.
    if (reminders.length === 0) return;
    const members = family.members;
    const timer = setTimeout(async () => {
      const previous = await AsyncStorage.getItem(HASH_KEY);
      if (previous === fingerprint({ reminders, family: members })) return;
      save(reminders, members, true).catch(() => undefined);
    }, 3000);
    return () => clearTimeout(timer);
  }, [on, ready, family.ready, reminders, family.members]);

  return null;
}

/** Forgets the Drive link on this browser, used when the account is deleted. */
export async function forgetDrive() {
  await AsyncStorage.multiRemove([LINKED_KEY, HASH_KEY, LAST_BACKUP_KEY]).catch(() => undefined);
  set({ linked: null, last: null, status: 'idle' });
}

/** Turns automatic backup back on for this email without touching Drive, after a reset. */
export async function relinkDrive(email: string) {
  await AsyncStorage.setItem(LINKED_KEY, email).catch(() => undefined);
  set({ linked: email });
}
