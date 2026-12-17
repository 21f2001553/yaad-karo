/**
 * Light or dark mode. Follows the phone or browser until the person picks
 * one with the sun/moon button; the choice is remembered.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { useColorScheme } from 'react-native';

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

/** The colour scheme in use: the person's choice, else the system's. */
export function useScheme(): Scheme {
  const system = useColorScheme();
  const chosen = useSyncExternalStore(subscribe, () => override, () => override);
  return chosen ?? (system === 'dark' ? 'dark' : 'light');
}
