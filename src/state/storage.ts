/**
 * Persistence. Day 1 keeps reminders as one JSON document in AsyncStorage
 * (localStorage on the web), which works in Expo Go and in the browser with
 * no setup. The versioned envelope lets us migrate to SQLite and to Google
 * Drive backup later without losing anyone's data.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Reminder } from '@/lib/types';

const KEY = 'yaadkaro:data';
const VERSION = 1;

interface Envelope {
  version: number;
  reminders: Reminder[];
}

export async function loadReminders(): Promise<Reminder[]> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return [];
  try {
    const data = JSON.parse(raw) as Envelope;
    return Array.isArray(data.reminders) ? data.reminders : [];
  } catch {
    return [];
  }
}

export async function saveReminders(reminders: Reminder[]): Promise<void> {
  const data: Envelope = { version: VERSION, reminders };
  await AsyncStorage.setItem(KEY, JSON.stringify(data));
}
