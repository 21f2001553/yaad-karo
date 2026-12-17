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
  provider?: 'google' | 'email';
  /** When the person ticked "I agree to the Terms of Use and Privacy Policy" on the sign-in page. */
  agreedAt?: string;
}

interface AccountApi {
  ready: boolean;
  account: Account | null;
  /** True once the person chose to sign in or to carry on without an account. */
  onboarded: boolean;
  signIn(): Promise<Account>;
  /** Signs in with an email that was just verified with a code. */
  signInWithEmail(name: string, email: string): Account;
  signOut(): void;
  skip(): void;
}

const Ctx = createContext<AccountApi | null>(null);

interface Stored {
  account: Account | null;
  onboarded: boolean;
}

export function AccountProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<Stored>({ account: null, onboarded: false });

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!raw) return;
        const data = JSON.parse(raw) as Stored;
        setState({ account: data.account ?? null, onboarded: !!data.onboarded });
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
    const account: Account = { ...profile, signedInAt: now, agreedAt: now, provider: 'google' };
    save({ account, onboarded: true });
    return account;
  }, [save]);

  const signInWithEmail = useCallback(
    (name: string, email: string) => {
      const now = new Date().toISOString();
      const account: Account = { name: name.trim() || email.split('@')[0], email, signedInAt: now, agreedAt: now, provider: 'email' };
      setLoginHint(email);
      save({ account, onboarded: true });
      return account;
    },
    [save],
  );

  const signOut = useCallback(() => {
    signOutOfGoogle();
    save({ account: null, onboarded: true });
  }, [save]);

  const skip = useCallback(() => save({ account: state.account, onboarded: true }), [save, state.account]);

  const api = useMemo<AccountApi>(
    () => ({ ready, account: state.account, onboarded: state.onboarded, signIn, signInWithEmail, signOut, skip }),
    [ready, state, signIn, signInWithEmail, signOut, skip],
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
