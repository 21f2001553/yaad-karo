/**
 * Google Drive backup for the website, with no server: the browser gets a
 * short-lived token from Google and talks to Drive directly. Files go in the
 * hidden app-data folder, which only Yaad Karo can see (drive.appdata scope).
 */
import { GOOGLE_CLIENT_ID } from '@/config';
import type { Reminder } from './types';

const SCOPE = 'https://www.googleapis.com/auth/drive.appdata';
const FILE_NAME = 'yaad-karo-backup.json';
const DRIVE = 'https://www.googleapis.com/drive/v3';
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3';

export const driveBackupAvailable = GOOGLE_CLIENT_ID.length > 0;

export interface BackupFile {
  app: 'yaad-karo';
  version: 1;
  exportedAt: string;
  reminders: Reminder[];
}

interface TokenResponse {
  access_token?: string;
  expires_in?: number;
  error?: string;
}

interface GoogleOAuth {
  accounts: {
    oauth2: {
      initTokenClient(config: {
        client_id: string;
        scope: string;
        callback: (r: TokenResponse) => void;
        error_callback?: (e: { type: string; message?: string }) => void;
      }): { requestAccessToken(o?: { prompt?: string }): void };
    };
  };
}

declare global {
  var google: GoogleOAuth | undefined;
}

let scriptPromise: Promise<void> | null = null;
let cached: { token: string; expiresAt: number } | null = null;

function loadScript(): Promise<void> {
  if (globalThis.google?.accounts) return Promise.resolve();
  scriptPromise ??= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      scriptPromise = null;
      reject(new Error('Could not load Google sign-in. Check your internet connection.'));
    };
    document.head.appendChild(s);
  });
  return scriptPromise;
}

async function getToken(): Promise<string> {
  if (cached && cached.expiresAt > Date.now() + 60_000) return cached.token;
  await loadScript();
  return new Promise((resolve, reject) => {
    const client = globalThis.google!.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: SCOPE,
      callback: (r) => {
        if (!r.access_token) return reject(new Error(r.error ?? 'Google sign-in was cancelled.'));
        cached = { token: r.access_token, expiresAt: Date.now() + (r.expires_in ?? 3600) * 1000 };
        resolve(r.access_token);
      },
      error_callback: (e) => reject(new Error(e.type === 'popup_closed' ? 'Google sign-in was cancelled.' : e.message ?? 'Google sign-in failed.')),
    });
    client.requestAccessToken({ prompt: '' });
  });
}

async function drive(path: string, token: string, init: RequestInit = {}, base = DRIVE): Promise<Response> {
  const res = await fetch(`${base}${path}`, { ...init, headers: { Authorization: `Bearer ${token}`, ...(init.headers ?? {}) } });
  if (res.status === 401) cached = null;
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
export async function backupToDrive(reminders: Reminder[]): Promise<string> {
  const token = await getToken();
  const data: BackupFile = { app: 'yaad-karo', version: 1, exportedAt: new Date().toISOString(), reminders };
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
export async function restoreFromDrive(): Promise<BackupFile | null> {
  const token = await getToken();
  const file = await findFile(token);
  if (!file) return null;
  const res = await drive(`/files/${file.id}?alt=media`, token);
  const data = (await res.json()) as BackupFile;
  if (data?.app !== 'yaad-karo' || !Array.isArray(data.reminders)) throw new Error('The backup file is not a Yaad Karo backup.');
  return data;
}
