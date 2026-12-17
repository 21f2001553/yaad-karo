import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { AutoDebits } from '@/components/auto-debits';
import { CalendarConnect } from '@/components/calendar-connect';
import { AddFab } from '@/components/fab';
import { SpendSummary } from '@/components/spend-summary';
import { MonthGrid, monthOf, type MonthRef } from '@/components/month-grid';
import { ReminderCard } from '@/components/reminder-card';
import { Button, Card, Chip, Screen, Section, T } from '@/components/ui';
import { t } from '@/i18n';
import { formatDay, monthYear } from '@/lib/dates';
import { sortByDue, urgencyOf } from '@/lib/reminders';
import { useReminders } from '@/state/reminders-context';
import { space, useTheme } from '@/theme';

export default function CalendarScreen() {
  const theme = useTheme();
  const { reminders, today, renew } = useReminders();
  const [month, setMonth] = useState<MonthRef>(monthOf(today));
  const [selected, setSelected] = useState<string | undefined>(undefined);

  const dots: Record<string, string[]> = {};
  for (const r of reminders) {
    if (r.status === 'done') continue;
    (dots[r.dueDate] ??= []).push(theme.urgency[urgencyOf(r, today)]);
  }

  const monthPrefix = `${month.year}-${String(month.month + 1).padStart(2, '0')}`;
  const list = reminders
    .filter((r) => (selected ? r.dueDate === selected : r.dueDate.startsWith(monthPrefix)))
    .sort(sortByDue);

  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <View style={{ paddingTop: space.lg, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <T variant="title">{t('tab.calendar')}</T>
          <Chip
            label={t('calendar.today')}
            onPress={() => {
              setMonth(monthOf(today));
              setSelected(today);
            }}
          />
        </View>
        <Card style={{ marginTop: space.lg, paddingHorizontal: space.sm }}>
          <MonthGrid
            month={month}
            onMonthChange={(m) => {
              setMonth(m);
              setSelected(undefined);
            }}
            selected={selected}
            onSelect={(d) => {
              setSelected(d === selected ? undefined : d);
              if (!d.startsWith(monthPrefix)) setMonth(monthOf(d));
            }}
            today={today}
            dots={dots}
          />
        </Card>

        <Section
          title={selected ? formatDay(selected, true) : t('calendar.thisMonth', { month: monthYear(month.year, month.month) })}>
          {list.length === 0 ? (
            <T variant="muted">{t('calendar.noItems')}</T>
          ) : (
            list.map((r) => <ReminderCard key={r.id} reminder={r} today={today} onRenew={() => renew(r.id)} />)
          )}
          {selected ? (
            <Button
              label={t('calendar.addOnDay')}
              variant="secondary"
              icon="add"
              onPress={() => router.push({ pathname: '/reminder/new', params: { date: selected } })}
            />
          ) : null}
        </Section>

        <Section title={t('autopay.section')}>
          <AutoDebits reminders={reminders} today={today} />
        </Section>

        <Section title={t('spend.title')}>
          <SpendSummary reminders={reminders} today={today} />
        </Section>

        <Section title={t('cal.section')}>
          <CalendarConnect />
        </Section>
      </Screen>
      <AddFab date={selected} />
    </View>
  );
}
