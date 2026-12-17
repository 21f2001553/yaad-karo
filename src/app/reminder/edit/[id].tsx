import { router, useLocalSearchParams } from 'expo-router';

import { ReminderForm } from '@/components/reminder-form';
import { Screen, T } from '@/components/ui';
import { t } from '@/i18n';
import { useReminders } from '@/state/reminders-context';

export default function EditReminderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { get, update, today, reminders } = useReminders();
  const reminder = get(id);
  const people = Array.from(new Set(reminders.map((r) => r.person)));

  if (!reminder) {
    return (
      <Screen edges={['bottom']}>
        <T variant="muted" style={{ marginTop: 24 }}>
          {t('detail.notFound')}
        </T>
      </Screen>
    );
  }

  return (
    <Screen edges={['bottom']}>
      <ReminderForm
        key={reminder.id}
        initial={reminder}
        today={today}
        knownPeople={people}
        onSubmit={(draft) => {
          update(reminder.id, draft);
          router.back();
        }}
      />
    </Screen>
  );
}
