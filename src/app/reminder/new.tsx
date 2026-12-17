import { router, useLocalSearchParams } from 'expo-router';

import { ReminderForm } from '@/components/reminder-form';
import { Screen } from '@/components/ui';
import { CATEGORIES } from '@/lib/categories';
import { isValidDay } from '@/lib/dates';
import type { CategoryId } from '@/lib/types';
import { useReminders } from '@/state/reminders-context';

export default function NewReminderScreen() {
  const params = useLocalSearchParams<{ category?: string; date?: string }>();
  const { add, today, reminders } = useReminders();
  const category = CATEGORIES.find((c) => c.id === params.category)?.id as CategoryId | undefined;
  const date = params.date && isValidDay(params.date) ? params.date : undefined;
  const people = Array.from(new Set(reminders.map((r) => r.person)));

  return (
    <Screen edges={['bottom']}>
      <ReminderForm
        initialCategory={category}
        initialDate={date}
        today={today}
        knownPeople={people}
        onSubmit={(draft) => {
          const r = add(draft);
          router.replace({ pathname: '/reminder/[id]', params: { id: r.id } });
        }}
      />
    </Screen>
  );
}
