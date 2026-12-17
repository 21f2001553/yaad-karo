/**
 * Light or dark mode. Light is the default; dark only when the person picks
 * it with the sun/moon button. The choice is remembered.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

export type Scheme = 'light' | 'dark';
const KEY = 'yaadkaro:theme';

let override: Scheme | null = null;
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

export function loadThemeMode(): Promise<void> {
  return AsyncStorage.getItem(KEY)
    .then((v) => {
      if (v === 'light' || v === 'dark') {
        override = v;
        emit();
      }
    })
    .catch(() => undefined);
}

export function setThemeMode(scheme: Scheme) {
  override = scheme;
  emit();
  AsyncStorage.setItem(KEY, scheme).catch(() => undefined);
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

/** The colour scheme in use: the person's choice, else light. */
export function useScheme(): Scheme {
  const chosen = useSyncExternalStore(subscribe, () => override, () => override);
  return chosen ?? 'light';
}
