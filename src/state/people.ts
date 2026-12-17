import { sameName } from '@/lib/family';
import { useFamily } from './family-context';
import { useReminders } from './reminders-context';

/** Names to offer in the "For whom" picker: family members first, then other names used before. */
export function usePeople(): string[] {
  const { members } = useFamily();
  const { reminders } = useReminders();
  const names: string[] = members.map((m) => m.name);
  if (!members.some((m) => m.relation === 'self') && !names.some((n) => sameName(n, 'Me'))) names.unshift('Me');
  for (const r of reminders) if (!names.some((n) => sameName(n, r.person))) names.push(r.person);
  return names;
}
