import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { setLocale, type Locale } from '@/i18n';

const KEY = 'yaadkaro:lang';

/** The browser's or phone's own language, when it is one we have. */
function deviceLocale(): Locale {
  const lang = typeof navigator !== 'undefined' ? (navigator.language ?? '').toLowerCase() : '';
  if (lang.startsWith('hi')) return 'hi';
  if (lang.startsWith('te')) return 'te';
  return 'en';
}

const Ctx = createContext<{ locale: Locale; change(l: Locale): void } | null>(null);

/** Holds the app language. Renders nothing until the saved choice is loaded, so text never flickers. */
export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setState] = useState<Locale | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((saved) => (saved === 'en' || saved === 'hi' || saved === 'te' ? saved : deviceLocale()))
      .catch(() => 'en' as Locale)
      .then((l) => {
        setLocale(l);
        setState(l);
      });
  }, []);

  const change = useCallback((l: Locale) => {
    setLocale(l);
    setState(l);
    AsyncStorage.setItem(KEY, l).catch(() => undefined);
  }, []);

  const value = useMemo(() => (locale ? { locale, change } : null), [locale, change]);
  if (!value) return null;
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useLocale() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useLocale must be used inside LocaleProvider');
  return ctx;
}
