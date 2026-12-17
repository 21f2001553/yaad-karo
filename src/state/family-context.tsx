import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { MEMBER_COLORS, guessRelation, sameName, sortMembers, type FamilyMember, type Relation } from '@/lib/family';

/** Family members, stored on this device next to the reminders. */
const KEY = 'yaadkaro:family';

interface FamilyApi {
  ready: boolean;
  members: FamilyMember[];
  get(id: string): FamilyMember | undefined;
  find(name: string): FamilyMember | undefined;
  add(name: string, relation?: Relation, contact?: Contact): FamilyMember;
  /** Adds everyone in the list who is not a member yet. */
  addMany(names: string[]): void;
  update(id: string, patch: Partial<Pick<FamilyMember, 'name' | 'relation' | 'color' | 'email' | 'phone' | 'emailVerified'>>): void;
  remove(id: string): void;
  replaceAll(list: FamilyMember[]): void;
}

const Ctx = createContext<FamilyApi | null>(null);

export interface Contact {
  email?: string;
  phone?: string;
}

function newMember(name: string, relation: Relation | undefined, index: number, contact: Contact = {}): FamilyMember {
  return {
    ...contact,
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
    name: name.trim(),
    relation: relation ?? guessRelation(name),
    color: MEMBER_COLORS[index % MEMBER_COLORS.length],
    createdAt: new Date().toISOString(),
  };
}

export function FamilyProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [members, setMembers] = useState<FamilyMember[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        const list = raw ? (JSON.parse(raw) as { members?: FamilyMember[] }).members : undefined;
        if (Array.isArray(list)) setMembers(list);
      })
      .catch(() => undefined)
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(KEY, JSON.stringify({ version: 1, members })).catch(() => undefined);
  }, [members, ready]);

  const add = useCallback((name: string, relation?: Relation, contact?: Contact) => {
    let created: FamilyMember | undefined;
    setMembers((prev) => {
      const existing = prev.find((m) => sameName(m.name, name));
      if (existing) {
        created = existing;
        return prev;
      }
      created = newMember(name, relation, prev.length, contact);
      return [...prev, created];
    });
    return created ?? newMember(name, relation, 0, contact);
  }, []);

  const addMany = useCallback((names: string[]) => {
    setMembers((prev) => {
      const next = [...prev];
      for (const name of names) {
        if (name.trim() && !next.some((m) => sameName(m.name, name))) next.push(newMember(name, undefined, next.length));
      }
      return next;
    });
  }, []);

  const update = useCallback((id: string, patch: Partial<Pick<FamilyMember, 'name' | 'relation' | 'color' | 'email' | 'phone' | 'emailVerified'>>) => {
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id !== id) return m;
        const next = { ...m, ...patch, name: (patch.name ?? m.name).trim(), updatedAt: new Date().toISOString() };
        // A new email address needs verifying again.
        if (patch.email !== undefined && patch.email?.toLowerCase() !== m.email?.toLowerCase() && patch.emailVerified === undefined) next.emailVerified = false;
        return next;
      }),
    );
  }, []);

  const remove = useCallback((id: string) => setMembers((prev) => prev.filter((m) => m.id !== id)), []);
  const replaceAll = useCallback((list: FamilyMember[]) => setMembers(list), []);

  const sorted = useMemo(() => sortMembers(members), [members]);

  const api = useMemo<FamilyApi>(
    () => ({
      ready,
      members: sorted,
      get: (id) => members.find((m) => m.id === id),
      find: (name) => members.find((m) => sameName(m.name, name)),
      add,
      addMany,
      update,
      remove,
      replaceAll,
    }),
    [ready, sorted, members, add, addMany, update, remove, replaceAll],
  );
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useFamily(): FamilyApi {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useFamily must be used inside FamilyProvider');
  return ctx;
}
