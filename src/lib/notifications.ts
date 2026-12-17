/**
 * Local phone notifications (Android and iOS). No server is involved: the
 * phone itself rings at 9:00 AM on each alert day.
 *
 * Web has its own no-op version in notifications.web.ts.
 */
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

import { t } from '@/i18n';
import { formatDay } from './dates';
import { planAlerts, type PlannedAlert } from './reminders';
import type { Reminder } from './types';

export const notificationsSupported = true;

const CHANNEL_ID = 'reminders';
export const ALERT_HOUR = 9;

let configured = false;

export async function configureNotifications(): Promise<void> {
  if (configured) return;
  configured = true;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Reminders',
      importance: AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
    });
  }
}

export type PermissionState = 'granted' | 'denied' | 'undetermined';

export async function getPermission(): Promise<PermissionState> {
  const { status } = await Notifications.getPermissionsAsync();
  return status as PermissionState;
}

export async function requestPermission(): Promise<PermissionState> {
  const current = await Notifications.getPermissionsAsync();
  if (current.status === 'granted') return 'granted';
  if (!current.canAskAgain) return current.status as PermissionState;
  const { status } = await Notifications.requestPermissionsAsync();
  return status as PermissionState;
}

function contentFor(alert: PlannedAlert, r: Reminder): Notifications.NotificationContentInput {
  const n = alert.daysLeft;
  const title =
    n < 0
      ? t('notif.title.overdue', { title: r.title })
      : n === 0
        ? t('notif.title.0', { title: r.title })
        : n === 1
          ? t('notif.title.1', { title: r.title })
          : t('notif.title.n', { n, title: r.title });
  return {
    title,
    body: t('notif.body', { date: formatDay(r.dueDate), person: r.person || 'Me' }),
    data: { reminderId: r.id },
    sound: true,
  };
}

// Re-syncs run one after another so two quick edits never interleave.
let queue: Promise<unknown> = Promise.resolve();

/**
 * Replaces every scheduled alert with a fresh plan built from `reminders`.
 * Cheap enough to run on every change and every app start.
 */
export function syncAlerts(reminders: Reminder[]): Promise<number> {
  const run = async () => {
    await configureNotifications();
    if ((await getPermission()) !== 'granted') return 0;
    const byId = new Map(reminders.map((r) => [r.id, r]));
    const plan = planAlerts(reminders, new Date(), 60, ALERT_HOUR);
    await Notifications.cancelAllScheduledNotificationsAsync();
    for (const alert of plan) {
      const r = byId.get(alert.reminderId);
      if (!r) continue;
      await Notifications.scheduleNotificationAsync({
        identifier: alert.key,
        content: contentFor(alert, r),
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: alert.fireAt,
          channelId: CHANNEL_ID,
        },
      });
    }
    return plan.length;
  };
  const next = queue.then(run, run);
  queue = next.catch(() => undefined);
  return next;
}

export async function scheduledCount(): Promise<number> {
  const all = await Notifications.getAllScheduledNotificationsAsync();
  return all.length;
}

export async function sendTestNotification(): Promise<boolean> {
  await configureNotifications();
  if ((await requestPermission()) !== 'granted') return false;
  await Notifications.scheduleNotificationAsync({
    content: { title: t('notif.test.title'), body: t('notif.test.body'), sound: true },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 5,
      channelId: CHANNEL_ID,
    },
  });
  return true;
}

/** Calls `onOpen` with the reminder id when the user taps an alert. */
export function onNotificationOpened(onOpen: (reminderId: string) => void): () => void {
  const handle = (response: Notifications.NotificationResponse | null) => {
    const id = response?.notification.request.content.data?.reminderId;
    if (typeof id === 'string') onOpen(id);
  };
  // App opened from a killed state by tapping an alert.
  const last = Notifications.getLastNotificationResponse();
  if (last) {
    handle(last);
    Notifications.clearLastNotificationResponse();
  }
  const sub = Notifications.addNotificationResponseReceivedListener(handle);
  return () => sub.remove();
}
