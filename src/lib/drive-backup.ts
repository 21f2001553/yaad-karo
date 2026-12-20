/**
 * Google Drive backup for the website and the phone apps, with no server: the
 * device gets a short-lived token from Google and talks to Drive directly. Files go in the
 * hidden app-data folder, which only Yaad Karo can see (drive.appdata scope).
 */
import { DRIVE_SCOPE, dropToken, getToken as getScopedToken, googleSignInAvailable, silentToken } from './google-auth';
import type { FamilyMember } from './family';
import type { Reminder } from './types';
import { validMembers, validReminders } from './validate';

const FILE_NAME = 'yaad-karo-backup.json';
const DRIVE = 'https://www.googleapis.com/drive/v3';
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3';

export const driveBackupAvailable = googleSignInAvailable;

export interface BackupFile {
  app: 'yaad-karo';
  version: 1;
  exportedAt: string;
  reminders: Reminder[];
  /** Added after launch; older backups have no family list. */
  family?: FamilyMember[];
}

/** Thrown by a silent backup when Google needs a tap before it gives a new token. */
export class NeedsTapError extends Error {
  constructor() {
    super('Tap to connect Google Drive again.');
  }
}

/** With silent, never opens a Google popup: browsers block popups that no tap started. */
async function getToken(silent = false): Promise<string> {
  if (!silent) return getScopedToken([DRIVE_SCOPE]);
  const token = await silentToken([DRIVE_SCOPE]);
  if (!token) throw new NeedsTapError();
  return token;
}

async function drive(path: string, token: string, init: RequestInit = {}, base = DRIVE): Promise<Response> {
  const res = await fetch(`${base}${path}`, { ...init, headers: { Authorization: `Bearer ${token}`, ...(init.headers ?? {}) } });
  if (res.status === 401 || res.status === 403) dropToken([DRIVE_SCOPE]);
  if (!res.ok) throw new Error(`Google Drive error (${res.status}). Please try again.`);
  return res;
}

async function findFile(token: string): Promise<{ id: string; modifiedTime: string } | null> {
  const q = encodeURIComponent(`name='${FILE_NAME}'`);
  const res = await drive(`/files?spaces=appDataFolder&q=${q}&fields=files(id,modifiedTime)&orderBy=modifiedTime desc`, token);
  const body = (await res.json()) as { files: { id: string; modifiedTime: string }[] };
  return body.files[0] ?? null;
}

/** Saves all reminders to the user's own Drive. Returns the backup time. */
export async function backupToDrive(reminders: Reminder[], family: FamilyMember[] = [], silent = false): Promise<string> {
  const token = await getToken(silent);
  const data: BackupFile = { app: 'yaad-karo', version: 1, exportedAt: new Date().toISOString(), reminders, family };
  const content = JSON.stringify(data);
  const existing = await findFile(token);
  if (existing) {
    await drive(`/files/${existing.id}?uploadType=media`, token, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: content }, UPLOAD);
  } else {
    const boundary = 'yaadkaro' + Math.random().toString(36).slice(2);
    const body =
      `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n` +
      JSON.stringify({ name: FILE_NAME, parents: ['appDataFolder'] }) +
      `\r\n--${boundary}\r\nContent-Type: application/json\r\n\r\n${content}\r\n--${boundary}--`;
    await drive('/files?uploadType=multipart', token, { method: 'POST', headers: { 'Content-Type': `multipart/related; boundary=${boundary}` }, body }, UPLOAD);
  }
  return data.exportedAt;
}

/** Reads the backup from Drive, or null if there is none yet. */
export async function restoreFromDrive(silent = false): Promise<BackupFile | null> {
  const token = await getToken(silent);
  const file = await findFile(token);
  if (!file) return null;
  const res = await drive(`/files/${file.id}?alt=media`, token);
  const data = (await res.json()) as BackupFile;
  if (data?.app !== 'yaad-karo' || !Array.isArray(data.reminders)) throw new Error('The backup file is not a Yaad Karo backup.');
  // Only well-formed entries are restored.
  return { ...data, reminders: validReminders(data.reminders), family: validMembers(data.family) };
}

/** Deletes the backup file from the person's Drive. Returns false if there was none. */
export async function deleteDriveBackup(): Promise<boolean> {
  const token = await getToken();
  const file = await findFile(token);
  if (!file) return false;
  await drive(`/files/${file.id}`, token, { method: 'DELETE' });
  return true;
}
