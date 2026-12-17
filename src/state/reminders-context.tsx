import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import { today } from '@/lib/dates';
import { requestPermission, syncAlerts } from '@/lib/notifications';
import { renew as renewReminder } from '@/lib/reminders';
import type { Reminder, ReminderDraft } from '@/lib/types';
import { sampleReminders } from './sample';
import { loadReminders, saveReminders } from './storage';

interface RemindersApi {
  ready: boolean;
  reminders: Reminder[];
  /** Today as YYYY-MM-DD; refreshes when the app comes back to the foreground. */
  today: string;
  get(id: string): Reminder | undefined;
  add(draft: ReminderDraft): Reminder;
  update(id: string, draft: Partial<ReminderDraft>): void;
  remove(id: string): void;
  renew(id: string): Reminder | undefined;
  setStatus(id: string, status: Reminder['status']): void;
  addSamples(): void;
  clearAll(): void;
  /** Moves every reminder of one person to a new name, used when a family member is renamed. */
  renamePerson(from: string, to: string): void;
  /** Replaces everything, used by restore from backup. */
  replaceAll(list: Reminder[]): void;
  /** Re-plan phone alerts, for example right after permission is granted. */
  resync(): Promise<number>;
}

const Ctx = createContext<RemindersApi | null>(null);

function newId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function fromDraft(draft: ReminderDraft): Reminder {
  const now = new Date().toISOString();
  return {
    ...draft,
    title: draft.title.trim(),
    person: draft.person.trim() || 'Me',
    id: newId(),
    status: draft.status ?? 'active',
    createdAt: now,
    updatedAt: now,
  };
}

export function RemindersProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [day, setDay] = useState(today());
  const askedPermission = useRef(false);
  const remindersRef = useRef<Reminder[]>([]);

  useEffect(() => {
    loadReminders().then((list) => {
      setReminders(list);
      setReady(true);
    });
  }, []);

  // Persist and re-plan alerts whenever the list changes.
  useEffect(() => {
    remindersRef.current = reminders;
    if (!ready) return;
    saveReminders(reminders);
    syncAlerts(reminders).catch(() => undefined);
  }, [reminders, ready]);

  // Keep "today" right if the app stays open past midnight.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') setDay(today());
    });
    return () => sub.remove();
  }, []);

  const mutate = useCallback((fn: (prev: Reminder[]) => Reminder[]) => setReminders(fn), []);

  const askOnce = useCallback(() => {
    if (askedPermission.current) return;
    askedPermission.current = true;
    requestPermission()
      .then((state) => (state === 'granted' ? syncAlerts(remindersRef.current) : 0))
      .catch(() => undefined);
  }, []);

  const api = useMemo<RemindersApi>(
    () => ({
      ready,
      reminders,
      today: day,
      get: (id) => reminders.find((r) => r.id === id),
      add: (draft) => {
        const r = fromDraft(draft);
        mutate((prev) => [...prev, r]);
        askOnce();
        return r;
      },
      update: (id, draft) =>
        mutate((prev) =>
          prev.map((r) => (r.id === id ? { ...r, ...draft, updatedAt: new Date().toISOString() } : r)),
        ),
      remove: (id) => mutate((prev) => prev.filter((r) => r.id !== id)),
      renew: (id) => {
        const current = reminders.find((r) => r.id === id);
        if (!current) return undefined;
        const next = renewReminder(current, today(), new Date().toISOString());
        mutate((prev) => prev.map((r) => (r.id === id ? next : r)));
        return next;
      },
      setStatus: (id, status) =>
        mutate((prev) => prev.map((r) => (r.id === id ? { ...r, status, updatedAt: new Date().toISOString() } : r))),
      addSamples: () => {
        mutate((prev) => [...prev, ...sampleReminders().map(fromDraft)]);
        askOnce();
      },
      clearAll: () => mutate(() => []),
      renamePerson: (from, to) =>
        mutate((prev) =>
          prev.map((r) =>
            r.person.trim().toLowerCase() === from.trim().toLowerCase()
              ? { ...r, person: to.trim(), updatedAt: new Date().toISOString() }
              : r,
          ),
        ),
      replaceAll: (list) => mutate(() => list),
      resync: () => syncAlerts(remindersRef.current),
    }),
    [ready, reminders, day, mutate, askOnce],
  );

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useReminders(): RemindersApi {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useReminders must be used inside RemindersProvider');
  return ctx;
}
