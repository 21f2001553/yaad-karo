import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AddFab } from '@/components/fab';
import { ReminderCard } from '@/components/reminder-card';
import { Chip, Screen, Section, T } from '@/components/ui';
import { Welcome } from '@/components/welcome';
import { t, type StringKey } from '@/i18n';
import { CATEGORIES } from '@/lib/categories';
import { sortByDue, urgencyOf } from '@/lib/reminders';
import type { CategoryId, Reminder, Urgency } from '@/lib/types';
import { useReminders } from '@/state/reminders-context';
import { radius, space, useTheme } from '@/theme';

const SECTIONS: { key: Urgency; label: StringKey }[] = [
  { key: 'overdue', label: 'home.section.overdue' },
  { key: 'week', label: 'home.section.week' },
  { key: 'month', label: 'home.section.month' },
  { key: 'later', label: 'home.section.later' },
  { key: 'done', label: 'home.section.done' },
];

function greeting(): string {
  const h = new Date().getHours();
  return t(h < 12 ? 'home.greeting.morning' : h < 17 ? 'home.greeting.afternoon' : 'home.greeting.evening');
}

export default function HomeScreen() {
  const theme = useTheme();
  const { reminders, today, renew, addSamples, ready } = useReminders();
  const [filter, setFilter] = useState<CategoryId | 'all'>('all');

  const visible = reminders.filter((r) => filter === 'all' || r.category === filter).sort(sortByDue);
  const groups = new Map<Urgency, Reminder[]>();
  for (const r of visible) {
    const u = urgencyOf(r, today);
    groups.set(u, [...(groups.get(u) ?? []), r]);
  }
  const count = (u: Urgency) => reminders.filter((r) => urgencyOf(r, today) === u).length;
  const usedCategories = CATEGORIES.filter((c) => reminders.some((r) => r.category === c.id));

  if (!ready) return <Screen>{null}</Screen>;

  return (
    <View style={{ flex: 1 }}>
      <Screen>
        {reminders.length === 0 ? (
          <Welcome onSample={addSamples} />
        ) : (
          <>
            <View style={{ paddingTop: space.lg }}>
              <T variant="muted">{greeting()}</T>
              <T variant="title">{t('appName')}</T>
              <T variant="muted" style={{ marginTop: 2 }}>
                {t('tagline')}
              </T>
            </View>

            <View style={styles.stats}>
              <Stat label={t('home.stat.overdue')} value={count('overdue')} color={theme.urgency.overdue} />
              <Stat label={t('home.stat.week')} value={count('week')} color={theme.urgency.week} />
              <Stat label={t('home.stat.month')} value={count('month')} color={theme.urgency.month} />
            </View>

            {usedCategories.length > 1 ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
                <Chip label={t('home.filter.all')} selected={filter === 'all'} onPress={() => setFilter('all')} />
                {usedCategories.map((c) => (
                  <Chip
                    key={c.id}
                    label={t(c.label)}
                    icon={c.icon}
                    color={c.color}
                    selected={filter === c.id}
                    onPress={() => setFilter(filter === c.id ? 'all' : c.id)}
                  />
                ))}
              </ScrollView>
            ) : null}

            {SECTIONS.map(({ key, label }) => {
              const items = groups.get(key);
              if (!items?.length) return null;
              return (
                <Section key={key} title={`${t(label)} · ${items.length}`}>
                  {items.map((r) => (
                    <ReminderCard key={r.id} reminder={r} today={today} onRenew={() => renew(r.id)} />
                  ))}
                </Section>
              );
            })}
          </>
        )}
      </Screen>
      {reminders.length ? <AddFab /> : null}
    </View>
  );
}

function Stat({ label, value, color }: { label: string; value: number; color: string }) {
  const theme = useTheme();
  return (
    <View style={[styles.stat, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <T style={{ fontSize: 26, fontWeight: '800', color: value ? color : theme.textMuted }}>{value}</T>
      <T variant="small" numberOfLines={1}>
        {label}
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  stats: { flexDirection: 'row', gap: space.sm, marginTop: space.xl },
  stat: { flex: 1, padding: space.md, borderRadius: radius.md, borderWidth: 1, gap: 2 },
  filters: { gap: space.sm, paddingTop: space.lg, paddingRight: space.lg },
});
