import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { setLoginHint, signInWithGoogle, signOutOfGoogle, type GoogleProfile } from '@/lib/google-auth';

/**
 * The signed-in Google profile, kept only on this device. Signing in is
 * optional: everything works without an account.
 */
const KEY = 'yaadkaro:account';

export interface Account extends GoogleProfile {
  signedInAt: string;
  /** How the person proved their email. Older saved accounts are Google ones. */
  provider?: 'google' | 'email' | 'apple';
  /** When the person ticked "I agree to the Terms of Use and Privacy Policy" on the sign-in page. */
  agreedAt?: string;
  /** Set once the person edits their name or photo, so signing in with Google again keeps their choice. */
  edited?: boolean;
}

interface AccountApi {
  ready: boolean;
  account: Account | null;
  /** True once the person chose to sign in or to carry on without an account. */
  onboarded: boolean;
  signIn(): Promise<Account>;
  /** Signs in with an email that was just verified with a code, or that Apple vouched for. */
  signInWithEmail(name: string, email: string, provider?: 'email' | 'apple'): Account;
  signOut(forget?: boolean): void;
  skip(): void;
  /** Changes the name or photo; a null picture removes the photo. */
  updateProfile(patch: { name?: string; picture?: string | null }): void;
}

const Ctx = createContext<AccountApi | null>(null);

interface Stored {
  account: Account | null;
  onboarded: boolean;
  /** A name or photo the person chose, kept after sign-out so signing in again restores it. */
  profile?: { email: string; name: string; picture?: string };
}

export function AccountProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<Stored>({ account: null, onboarded: false });

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!raw) return;
        const data = JSON.parse(raw) as Stored;
        setState({ account: data.account ?? null, onboarded: !!data.onboarded, profile: data.profile });
        setLoginHint(data.account?.email);
      })
      .catch(() => undefined)
      .finally(() => setReady(true));
  }, []);

  const save = useCallback((next: Stored) => {
    setState(next);
    AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => undefined);
  }, []);

  const signIn = useCallback(async () => {
    const profile = await signInWithGoogle();
    const now = new Date().toISOString();
    let account: Account = { ...profile, signedInAt: now, agreedAt: now, provider: 'google' };
    const before = state.account?.edited ? state.account : state.profile;
    if (before && before.email === profile.email) account = { ...account, name: before.name, picture: before.picture, edited: true };
    save({ account, onboarded: true });
    return account;
  }, [save, state.account, state.profile]);

  const signInWithEmail = useCallback(
    (name: string, email: string, provider: 'email' | 'apple' = 'email') => {
      const now = new Date().toISOString();
      let account: Account = { name: name.trim() || email.split('@')[0], email, signedInAt: now, agreedAt: now, provider };
      const kept = state.profile;
      if (kept && kept.email === email) account = { ...account, name: kept.name, picture: kept.picture, edited: true };
      setLoginHint(email);
      save({ account, onboarded: true });
      return account;
    },
    [save, state.profile],
  );

  const updateProfile = useCallback(
    (patch: { name?: string; picture?: string | null }) => {
      const current = state.account;
      if (!current) return;
      const next: Account = { ...current, edited: true };
      if (patch.name !== undefined && patch.name.trim()) next.name = patch.name.trim();
      if (patch.picture !== undefined) next.picture = patch.picture ?? undefined;
      save({ account: next, onboarded: true });
    },
    [save, state.account],
  );

  /** With forget, also drops the edited name and photo, used when the account is deleted. */
  const signOut = useCallback(
    (forget = false) => {
      signOutOfGoogle();
      const a = state.account;
      const profile = !forget && a?.edited ? { email: a.email, name: a.name, picture: a.picture } : forget ? undefined : state.profile;
      save({ account: null, onboarded: true, profile });
    },
    [save, state.account, state.profile],
  );

  const skip = useCallback(() => save({ account: state.account, onboarded: true }), [save, state.account]);

  const api = useMemo<AccountApi>(
    () => ({ ready, account: state.account, onboarded: state.onboarded, signIn, signInWithEmail, signOut, skip, updateProfile }),
    [ready, state, signIn, signInWithEmail, signOut, skip, updateProfile],
  );
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useAccount(): AccountApi {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAccount must be used inside AccountProvider');
  return ctx;
}

export function firstName(account: Account | null): string | undefined {
  return account?.name.trim().split(/\s+/)[0] || undefined;
}
