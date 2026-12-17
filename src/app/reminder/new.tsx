import { router, useLocalSearchParams } from 'expo-router';

import { ReminderForm } from '@/components/reminder-form';
import { Screen } from '@/components/ui';
import { CATEGORIES } from '@/lib/categories';
import { isValidDay } from '@/lib/dates';
import type { CategoryId } from '@/lib/types';
import { usePeople } from '@/state/people';
import { useReminders } from '@/state/reminders-context';

export default function NewReminderScreen() {
  const params = useLocalSearchParams<{ category?: string; date?: string; person?: string }>();
  const { add, today } = useReminders();
  const category = CATEGORIES.find((c) => c.id === params.category)?.id as CategoryId | undefined;
  const date = params.date && isValidDay(params.date) ? params.date : undefined;
  const people = usePeople();

  return (
    <Screen edges={['bottom']}>
      <ReminderForm
        initialCategory={category}
        initialDate={date}
        initialPerson={params.person || undefined}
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
