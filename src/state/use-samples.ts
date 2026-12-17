import { useCallback } from 'react';

import { useFamily } from './family-context';
import { useReminders } from './reminders-context';
import { sampleReminders } from './sample';

/** Adds the sample reminders and the family members they belong to. */
export function useAddSamples(): () => void {
  const { addSamples } = useReminders();
  const { addMany } = useFamily();
  return useCallback(() => {
    addSamples();
    addMany(Array.from(new Set(sampleReminders().map((r) => r.person))));
  }, [addSamples, addMany]);
}
