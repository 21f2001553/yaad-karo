/**
 * Sign in with Google in the Android and iPhone apps, with no server of our
 * own. Google's own sign-in sheet gives the app a short-lived token, which
 * reads the person's name, email and photo and powers Drive backup. Nothing
 * is sent to Yaad Karo. The website version lives in google-auth.web.ts.
 *
 * Needs the app built with the Google Sign-In SDK (the APK or a development
 * build). In Expo Go the native module is missing, so sign-in stays off and
 * the rest of the app works as usual.
 *
 * Setup: an Android OAuth client for the app's package and signing SHA-1, an
 * iOS OAuth client (EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID), and the existing Web
 * client ID (EXPO_PUBLIC_GOOGLE_CLIENT_ID), all in the same Google Cloud project.
 */
import { Platform } from 'react-native';

import { GOOGLE_CLIENT_ID, GOOGLE_IOS_CLIENT_ID } from '@/config';

type SignInModule = typeof import('@react-native-google-signin/google-signin');

function loadModule(): SignInModule | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- optional native module
    return require('@react-native-google-signin/google-signin') as SignInModule;
  } catch {
    return null;
  }
}

const mod = loadModule();

export const googleSignInAvailable =
  !!mod && GOOGLE_CLIENT_ID.length > 0 && (Platform.OS === 'android' || GOOGLE_IOS_CLIENT_ID.length > 0);

export const PROFILE_SCOPES = ['openid', 'email', 'profile'];
export const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.appdata';

export interface GoogleProfile {
  name: string;
  email: string;
  picture?: string;
}

/** Google's tokens last an hour; we refresh a little early. */
const TOKEN_LIFETIME_MS = 50 * 60 * 1000;
let cache: { token: string; scopes: string[]; expiresAt: number } | null = null;
let configured = false;

function signin() {
  if (!mod || !googleSignInAvailable) throw new Error('Google sign-in is not set up in this build of the app.');
  if (!configured) {
    mod.GoogleSignin.configure({
      webClientId: GOOGLE_CLIENT_ID,
      iosClientId: GOOGLE_IOS_CLIENT_ID || undefined,
      // Asked for in the same sheet as sign-in; the person may decline Drive.
      scopes: [DRIVE_SCOPE],
    });
    configured = true;
  }
  return mod.GoogleSignin;
}

function friendly(e: unknown): Error {
  const code = (e as { code?: string })?.code;
  const codes = mod?.statusCodes;
  if (codes && code === codes.SIGN_IN_CANCELLED) return new Error('Google sign-in was cancelled.');
  if (codes && code === codes.IN_PROGRESS) return new Error('Google sign-in is already open.');
  if (codes && code === codes.PLAY_SERVICES_NOT_AVAILABLE) return new Error('Google Play services is missing or out of date on this phone.');
  return e instanceof Error ? e : new Error('Google sign-in failed. Please try again.');
}

/** The Android/iOS SDK picks the account itself, so there is nothing to hint. */
export function setLoginHint(_email: string | undefined) {}

async function currentScopes(interactive: boolean): Promise<string[] | null> {
  const g = signin();
  const now = g.getCurrentUser();
  if (now) return now.scopes;
  const silent = await g.signInSilently();
  if (silent.type === 'success') return silent.data.scopes;
  if (!interactive) return null;
  if (Platform.OS === 'android') await g.hasPlayServices({ showPlayServicesUpdateDialog: true });
  const res = await g.signIn();
  if (res.type !== 'success') throw new Error('Google sign-in was cancelled.');
  return res.data.scopes;
}

async function tokenFor(scopes: string[], interactive: boolean): Promise<string | null> {
  if (cache && cache.expiresAt > Date.now() && scopes.every((s) => PROFILE_SCOPES.includes(s) || cache!.scopes.includes(s))) {
    return cache.token;
  }
  try {
    const g = signin();
    let granted = await currentScopes(interactive);
    if (!granted) return null;
    if (scopes.includes(DRIVE_SCOPE) && !granted.includes(DRIVE_SCOPE)) {
      if (!interactive) return null;
      const more = await g.addScopes({ scopes: [DRIVE_SCOPE] });
      if (!more || more.type !== 'success') throw new Error('Google Drive access was not given.');
      granted = more.data.scopes;
    }
    const { accessToken } = await g.getTokens();
    cache = { token: accessToken, scopes: granted, expiresAt: Date.now() + TOKEN_LIFETIME_MS };
    return accessToken;
  } catch (e) {
    if (!interactive) return null;
    throw friendly(e);
  }
}

/** Returns an access token for the scopes, opening Google's sheet if needed. */
export async function getToken(scopes: string[]): Promise<string> {
  const token = await tokenFor(scopes, true);
  if (!token) throw new Error('Google sign-in was cancelled.');
  return token;
}

/** A still-valid token from memory, or null. */
export function cachedToken(scopes: string[]): string | null {
  if (!cache || cache.expiresAt <= Date.now()) return null;
  return scopes.every((s) => PROFILE_SCOPES.includes(s) || cache!.scopes.includes(s)) ? cache.token : null;
}

/**
 * A token without showing anything to the person, or null. Phones can renew
 * a token quietly once the person has signed in, unlike browser popups.
 */
export function silentToken(scopes: string[]): Promise<string | null> {
  return tokenFor(scopes, false);
}

/** Forgets a token that Google rejected, so the next call fetches a fresh one. */
export function dropToken(_scopes: string[]) {
  const token = cache?.token;
  cache = null;
  if (token && mod && Platform.OS === 'android') mod.GoogleSignin.clearCachedAccessToken(token).catch(() => undefined);
}

/** Signs in and, in the same sheet, asks for the private Drive app folder. */
export async function signInWithGoogle(): Promise<GoogleProfile> {
  const token = await getToken(PROFILE_SCOPES);
  const user = signin().getCurrentUser()?.user;
  if (user?.email) {
    return { name: user.name || user.givenName || user.email.split('@')[0], email: user.email, picture: user.photo ?? undefined };
  }
  const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) throw new Error(`Google sign-in failed (${res.status}). Please try again.`);
  const u = (await res.json()) as { name?: string; given_name?: string; email?: string; picture?: string };
  if (!u.email) throw new Error('Google did not share an email address.');
  return { name: u.name || u.given_name || u.email.split('@')[0], email: u.email, picture: u.picture };
}

/** Signs out on this device and revokes the app's access with Google. */
export function signOutOfGoogle() {
  cache = null;
  if (!mod || !configured) return;
  const g = mod.GoogleSignin;
  g.revokeAccess()
    .catch(() => undefined)
    .finally(() => g.signOut().catch(() => undefined));
}
