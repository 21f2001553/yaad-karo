import { useEffect } from 'react';

import { emailAlertsAvailable, loadEmailAlerts, syncReminders } from '@/lib/email-alerts';
import { useReminders } from './reminders-context';

/** Keeps the email-alerts service up to date, a moment after each change. */
export function EmailAlertsSync() {
  const { reminders, ready } = useReminders();

  useEffect(() => {
    if (!ready || !emailAlertsAvailable) return;
    const timer = setTimeout(() => {
      loadEmailAlerts()
        .then((state) => (state ? syncReminders(state, reminders) : undefined))
        .catch(() => undefined);
    }, 1500);
    return () => clearTimeout(timer);
  }, [reminders, ready]);

  return null;
}
