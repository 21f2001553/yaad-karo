/**
 * Sign in with Apple, offered in the iPhone app next to Google as the App
 * Store asks (guideline 4.8). Apple gives a name and an email (which may be a
 * private relay address); like every account here, it stays on the device.
 */
import { Platform } from 'react-native';

type AppleModule = typeof import('expo-apple-authentication');

function load(): AppleModule | null {
  if (Platform.OS !== 'ios') return null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- iOS-only native module
    return require('expo-apple-authentication') as AppleModule;
  } catch {
    return null;
  }
}

const mod = load();

export const appleSignInSupported = !!mod;

export async function appleSignInAvailable(): Promise<boolean> {
  return mod ? mod.isAvailableAsync().catch(() => false) : false;
}

function emailFromToken(token: string | null): string | null {
  try {
    const part = token?.split('.')[1];
    if (!part) return null;
    const json = JSON.parse(atob(part.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(part.length / 4) * 4, '=')));
    return typeof json.email === 'string' ? json.email : null;
  } catch {
    return null;
  }
}

/** Returns the person's name and email, or null if they cancelled. */
export async function signInWithApple(): Promise<{ name: string; email: string } | null> {
  if (!mod) throw new Error('Sign in with Apple works only on iPhone and iPad.');
  try {
    const c = await mod.signInAsync({
      requestedScopes: [mod.AppleAuthenticationScope.FULL_NAME, mod.AppleAuthenticationScope.EMAIL],
    });
    // Apple shares the email only on the first sign-in; the identity token always has it.
    const email = c.email ?? emailFromToken(c.identityToken);
    if (!email) throw new Error('Apple did not share an email address.');
    const name = c.fullName ? mod.formatFullName(c.fullName).trim() : '';
    return { name, email };
  } catch (e) {
    if ((e as { code?: string })?.code === 'ERR_REQUEST_CANCELED') return null;
    throw e;
  }
}
