/**
 * Sign in with Google on the website, with no server of our own. The browser
 * gets a short-lived token from Google Identity Services and reads the
 * person's name, email and photo. Nothing is sent to Yaad Karo: the profile is
 * kept on this device, and the same tokens power Drive backup.
 */
import { GOOGLE_CLIENT_ID } from '@/config';

export const googleSignInAvailable = GOOGLE_CLIENT_ID.length > 0;

export const PROFILE_SCOPES = ['openid', 'email', 'profile'];
export const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.appdata';

export interface GoogleProfile {
  name: string;
  email: string;
  picture?: string;
}

interface TokenResponse {
  access_token?: string;
  expires_in?: number;
  /** The scopes the person actually granted, space separated. */
  scope?: string;
  error?: string;
}

interface GoogleOAuth {
  accounts: {
    oauth2: {
      initTokenClient(config: {
        client_id: string;
        scope: string;
        login_hint?: string;
        callback: (r: TokenResponse) => void;
        error_callback?: (e: { type: string; message?: string }) => void;
      }): { requestAccessToken(o?: { prompt?: string }): void };
      revoke(token: string, done?: () => void): void;
    };
  };
}

declare global {
  var google: GoogleOAuth | undefined;
}

let scriptPromise: Promise<void> | null = null;
const cache = new Map<string, { token: string; expiresAt: number }>();
let hint: string | undefined;

/** Lets Google pick the signed-in account without asking again. */
export function setLoginHint(email: string | undefined) {
  hint = email;
}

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

/** Returns an access token for the scopes, opening Google's popup if needed. */
export async function getToken(scopes: string[]): Promise<string> {
  const key = scopes.join(' ');
  const hit = cache.get(key);
  if (hit && hit.expiresAt > Date.now() + 60_000) return hit.token;
  await loadScript();
  return new Promise((resolve, reject) => {
    const client = globalThis.google!.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: key,
      login_hint: hint,
      callback: (r) => {
        if (!r.access_token) return reject(new Error(r.error ?? 'Google sign-in was cancelled.'));
        const entry = { token: r.access_token, expiresAt: Date.now() + (r.expires_in ?? 3600) * 1000 };
        const granted = (r.scope ?? key).split(' ');
        cache.set(key, entry);
        // One popup can grant both sign-in and Drive; remember each part on its own.
        if (granted.includes('email')) cache.set(PROFILE_SCOPES.join(' '), entry);
        if (granted.includes(DRIVE_SCOPE)) cache.set(DRIVE_SCOPE, entry);
        resolve(r.access_token);
      },
      error_callback: (e) =>
        reject(new Error(e.type === 'popup_closed' ? 'Google sign-in was cancelled.' : (e.message ?? 'Google sign-in failed.'))),
    });
    client.requestAccessToken({ prompt: '' });
  });
}

/** A token that is still valid, without opening any popup, or null. */
export function cachedToken(scopes: string[]): string | null {
  const hit = cache.get(scopes.join(' '));
  return hit && hit.expiresAt > Date.now() + 60_000 ? hit.token : null;
}

/** Browsers block popups that no tap started, so only a cached token is used. */
export async function silentToken(scopes: string[]): Promise<string | null> {
  return cachedToken(scopes);
}

/** Forgets a token that Google rejected. */
export function dropToken(scopes: string[]) {
  cache.delete(scopes.join(' '));
}

/**
 * Signs in and, in the same Google popup, asks for the private Drive app
 * folder so backups can run on their own. The person may untick Drive; then
 * sign-in still works and backups stay manual.
 */
export async function signInWithGoogle(): Promise<GoogleProfile> {
  const token = await getToken([...PROFILE_SCOPES, DRIVE_SCOPE]);
  const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) {
    dropToken(PROFILE_SCOPES);
    throw new Error(`Google sign-in failed (${res.status}). Please try again.`);
  }
  const u = (await res.json()) as { name?: string; given_name?: string; email?: string; picture?: string };
  if (!u.email) throw new Error('Google did not share an email address.');
  hint = u.email;
  return { name: u.name || u.given_name || u.email.split('@')[0], email: u.email, picture: u.picture };
}

/** Signs out on this device and revokes the tokens with Google. */
export function signOutOfGoogle() {
  for (const { token } of cache.values()) {
    try {
      globalThis.google?.accounts.oauth2.revoke(token);
    } catch {
      // Revoking is best effort; the local profile is cleared either way.
    }
  }
  cache.clear();
  hint = undefined;
}
