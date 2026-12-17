import { en, type StringKey } from './en';

/**
 * A deliberately tiny translation layer. Every user-facing string goes
 * through t(), so adding Hindi or Telugu later means adding a dictionary,
 * not touching screens.
 */
export type Locale = 'en';

const dictionaries: Record<Locale, Record<StringKey, string>> = { en };

let current: Locale = 'en';

export function setLocale(locale: Locale) {
  current = locale;
}

export function t(key: StringKey, params?: Record<string, string | number>): string {
  const template = dictionaries[current][key] ?? en[key] ?? key;
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (_, name: string) =>
    params[name] !== undefined ? String(params[name]) : `{${name}}`,
  );
}

export type { StringKey };
