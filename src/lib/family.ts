/**
 * Family members. Reminders keep the person's name as plain text, so a member
 * is a name plus a relation and a colour. Pure helpers live here so they can
 * be tested without React Native.
 */
import type { Reminder } from './types';

export type Relation =
  | 'self'
  | 'spouse'
  | 'parent'
  | 'child'
  | 'sibling'
  | 'grandparent'
  | 'pet'
  | 'vehicle'
  | 'home'
  | 'other';

export interface FamilyMember {
  id: string;
  name: string;
  relation: Relation;
  color: string;
  createdAt: string;
  /** Last change, used to merge a shared family list. Older data may not have it. */
  updatedAt?: string;
  /** Optional contact details, kept on this device, for invites and (later) their own alerts. */
  email?: string;
  phone?: string;
  /** True once the member typed in the code we emailed them. */
  emailVerified?: boolean;
}

export const RELATIONS: { id: Relation; icon: string }[] = [
  { id: 'self', icon: 'person' },
  { id: 'spouse', icon: 'heart' },
  { id: 'parent', icon: 'people' },
  { id: 'child', icon: 'happy' },
  { id: 'sibling', icon: 'person-add' },
  { id: 'grandparent', icon: 'flower' },
  { id: 'pet', icon: 'paw' },
  { id: 'vehicle', icon: 'car-sport' },
  { id: 'home', icon: 'home' },
  { id: 'other', icon: 'ellipse' },
];

export const MEMBER_COLORS = ['#0F766E', '#F97316', '#7C3AED', '#DB2777', '#2563EB', '#CA8A04', '#059669', '#DC2626'];

/** Guesses a relation from a common name, so imported people look right. */
export function guessRelation(name: string): Relation {
  const n = name.trim().toLowerCase();
  if (['me', 'myself', 'self', 'i'].includes(n)) return 'self';
  if (['amma', 'nanna', 'mom', 'dad', 'mummy', 'papa', 'maa', 'mother', 'father', 'appa', 'ammi', 'abbu'].includes(n)) return 'parent';
  if (['wife', 'husband', 'spouse'].includes(n)) return 'spouse';
  if (['dadi', 'nani', 'dada', 'nana', 'thatha', 'ammamma', 'nanamma', 'paati', 'grandma', 'grandpa'].includes(n)) return 'grandparent';
  if (['son', 'daughter', 'beta', 'beti', 'kid', 'baby'].includes(n)) return 'child';
  if (['anna', 'akka', 'bhai', 'didi', 'brother', 'sister', 'chelli', 'thammudu'].includes(n)) return 'sibling';
  if (['car', 'bike', 'scooty', 'scooter', 'activa'].includes(n)) return 'vehicle';
  if (['home', 'house', 'flat', 'ghar', 'illu'].includes(n)) return 'home';
  if (['bruno', 'tommy', 'moti', 'sheru', 'kitty', 'dog', 'cat'].includes(n)) return 'pet';
  return 'other';
}

export function relationIcon(relation: Relation): string {
  return RELATIONS.find((r) => r.id === relation)?.icon ?? 'ellipse';
}

export function sameName(a: string, b: string): boolean {
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}

/** People named in reminders who are not family members yet, most used first. */
export function unlistedPeople(members: FamilyMember[], reminders: Reminder[]): string[] {
  const counts = new Map<string, number>();
  for (const r of reminders) {
    const name = r.person.trim();
    if (!name || members.some((m) => sameName(m.name, name))) continue;
    const key = [...counts.keys()].find((k) => sameName(k, name)) ?? name;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([name]) => name);
}

export function remindersFor(name: string, reminders: Reminder[]): Reminder[] {
  return reminders.filter((r) => sameName(r.person, name));
}

/** Self first, then by relation order, then by name. */
export function sortMembers(members: FamilyMember[]): FamilyMember[] {
  const order = (m: FamilyMember) => RELATIONS.findIndex((r) => r.id === m.relation);
  return [...members].sort((a, b) => order(a) - order(b) || a.name.localeCompare(b.name));
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  return (parts[0][0] + (parts[1]?.[0] ?? '')).toUpperCase();
}

/** Turns an Indian mobile number into WhatsApp's format (91XXXXXXXXXX), or null if it does not look valid. */
export function whatsappNumber(phone: string | undefined): string | null {
  const digits = (phone ?? '').replace(/\D/g, '');
  if (/^[6-9]\d{9}$/.test(digits)) return '91' + digits;
  if (/^0[6-9]\d{9}$/.test(digits)) return '91' + digits.slice(1);
  if (/^91[6-9]\d{9}$/.test(digits)) return digits;
  if (digits.length >= 11 && digits.length <= 15 && !digits.startsWith('0')) return digits;
  return null;
}

export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}
