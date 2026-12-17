/**
 * Optional email alerts. Only people who turn this on send a minimal copy of
 * their active reminders (title, person, due date, alert days) to the
 * Yaad Karo alerts service, which emails them at 9:00 AM IST on alert days.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

import { ALERTS_API_URL } from '@/config';
import type { Reminder } from './types';

const KEY = 'yaadkaro:email-alerts';

export interface EmailAlertsState {
  email: string;
  token: string;
  verified: boolean;
}

export const emailAlertsAvailable = ALERTS_API_URL.length > 0;

export async function loadEmailAlerts(): Promise<EmailAlertsState | null> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as EmailAlertsState;
  } catch {
    return null;
  }
}

async function save(state: EmailAlertsState | null) {
  if (state) await AsyncStorage.setItem(KEY, JSON.stringify(state));
  else await AsyncStorage.removeItem(KEY);
}

async function call<T>(path: string, init: RequestInit & { token?: string } = {}): Promise<T> {
  const { token, headers, ...rest } = init;
  const res = await fetch(`${ALERTS_API_URL}${path}`, {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(headers as Record<string, string> | undefined),
    },
  });
  const body = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new Error(body.error ?? `Request failed (${res.status})`);
  return body;
}

export async function subscribe(email: string, reminders: Reminder[]): Promise<EmailAlertsState> {
  const r = await call<{ token: string; email: string; verified: boolean }>('/api/subscribe', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
  const state = { email: r.email, token: r.token, verified: r.verified };
  await save(state);
  await syncReminders(state, reminders);
  return state;
}

/** Refreshes whether the email has been confirmed. Clears local state if the server forgot us. */
export async function refreshStatus(state: EmailAlertsState): Promise<EmailAlertsState | null> {
  try {
    const r = await call<{ email: string; verified: boolean }>('/api/status', { token: state.token });
    const next = { ...state, verified: r.verified };
    await save(next);
    return next;
  } catch (e) {
    if (e instanceof Error && /signed up/i.test(e.message)) {
      await save(null);
      return null;
    }
    return state;
  }
}

export async function syncReminders(state: EmailAlertsState, reminders: Reminder[]): Promise<void> {
  const payload = reminders
    .filter((r) => r.status === 'active')
    .map((r) => ({ id: r.id, title: r.title, person: r.person, dueDate: r.dueDate, alertDays: r.alertDays, status: r.status }));
  await call('/api/reminders', { method: 'PUT', token: state.token, body: JSON.stringify({ reminders: payload }) });
}

export async function unsubscribe(state: EmailAlertsState): Promise<void> {
  await call('/api/subscription', { method: 'DELETE', token: state.token }).catch(() => undefined);
  await save(null);
}
