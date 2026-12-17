/**
 * Native (Android/iOS) Google sign-in needs a development build with the
 * Google Sign-In SDK, which comes with the APK. The website version lives in
 * google-auth.web.ts.
 */
export const googleSignInAvailable = false;

export const PROFILE_SCOPES = ['openid', 'email', 'profile'];
export const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.appdata';

export interface GoogleProfile {
  name: string;
  email: string;
  picture?: string;
}

export function setLoginHint(_email: string | undefined) {}

export async function getToken(_scopes: string[]): Promise<string> {
  throw new Error('Google sign-in is available on the website for now.');
}

export function dropToken(_scopes: string[]) {}

export function cachedToken(_scopes: string[]): string | null {
  return null;
}

export async function signInWithGoogle(): Promise<GoogleProfile> {
  throw new Error('Google sign-in is available on the website for now.');
}

export function signOutOfGoogle() {}
