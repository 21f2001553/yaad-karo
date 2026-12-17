/**
 * Web version: browsers cannot ring an alert while the tab is closed, so the
 * website only shows reminders. Phone alerts come from the Android/iOS app,
 * and email or WhatsApp alerts arrive with the premium tier later.
 */
import type { Reminder } from './types';

export const notificationsSupported = false;
export const ALERT_HOUR = 9;
export type PermissionState = 'granted' | 'denied' | 'undetermined';

export async function configureNotifications(): Promise<void> {}
export async function getPermission(): Promise<PermissionState> {
  return 'denied';
}
export async function requestPermission(): Promise<PermissionState> {
  return 'denied';
}
export async function syncAlerts(_reminders: Reminder[]): Promise<number> {
  return 0;
}
export async function scheduledCount(): Promise<number> {
  return 0;
}
export async function sendTestNotification(): Promise<boolean> {
  return false;
}
export function onNotificationOpened(_onOpen: (reminderId: string) => void): () => void {
  return () => {};
}
