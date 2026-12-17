import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { LOCALES, setLocale, type Locale } from '@/i18n';
import { loadThemeMode } from './theme-mode';

const KEY = 'yaadkaro:lang';

const isLocale = (v: unknown): v is Locale => LOCALES.some((l) => l.id === v);

const Ctx = createContext<{ locale: Locale; change(l: Locale): void } | null>(null);

/** Holds the app language. English is the default; only a choice the person made changes it. Renders nothing until the saved choice is loaded, so text never flickers. */
export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setState] = useState<Locale | null>(null);

  useEffect(() => {
    Promise.all([AsyncStorage.getItem(KEY), loadThemeMode()])
      .then(([saved]) => (isLocale(saved) ? saved : 'en'))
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
