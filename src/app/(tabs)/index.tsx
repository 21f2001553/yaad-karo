import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';

import { Avatar } from '@/components/brand';
import { DisplayControls } from '@/components/display-controls';
import { MemberAvatar } from '@/components/family-ui';
import { AddFab } from '@/components/fab';
import { ReminderCard } from '@/components/reminder-card';
import { Chip, Screen, Section, T, notify } from '@/components/ui';
import { Welcome } from '@/components/welcome';
import { t, type StringKey } from '@/i18n';
import { autoDebitsByBank } from '@/lib/autopay';
import { CATEGORIES } from '@/lib/categories';
import { formatRupees } from '@/lib/format';
import { sameName } from '@/lib/family';
import { sortByDue, urgencyOf } from '@/lib/reminders';
import type { CategoryId, Reminder, Urgency } from '@/lib/types';
import { firstName, useAccount } from '@/state/account-context';
import { saveNow, useDriveSync } from '@/state/drive-autosync';
import { useFamily } from '@/state/family-context';
import { useReminders } from '@/state/reminders-context';
import { useAddSamples } from '@/state/use-samples';
import { WIDE_WIDTH, fonts, radius, space, useTheme } from '@/theme';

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
  const { reminders, today, renew, ready } = useReminders();
  const { account } = useAccount();
  const { members } = useFamily();
  const addSamples = useAddSamples();
  const drive = useDriveSync();
  const [filter, setFilter] = useState<CategoryId | 'all'>('all');
  const [person, setPerson] = useState<string | null>(null);

  const visible = reminders
    .filter((r) => filter === 'all' || r.category === filter)
    .filter((r) => !person || sameName(r.person, person))
    .sort(sortByDue);
  const groups = new Map<Urgency, Reminder[]>();
  for (const r of visible) {
    const u = urgencyOf(r, today);
    groups.set(u, [...(groups.get(u) ?? []), r]);
  }
  const count = (u: Urgency) => reminders.filter((r) => urgencyOf(r, today) === u).length;
  const usedCategories = CATEGORIES.filter((c) => reminders.some((r) => r.category === c.id));
  const people = members.filter((m) => reminders.some((r) => sameName(r.person, m.name)));
  const name = firstName(account);
  const { width } = useWindowDimensions();
  const debits = autoDebitsByBank(reminders, today, 30);

  if (!ready) return <Screen>{null}</Screen>;

  if (reminders.length === 0) {
    return (
      <Screen maxWidth={WIDE_WIDTH}>
        <Welcome onSample={addSamples} />
      </Screen>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <Screen>
        {width < 900 ? (
          <View style={{ paddingTop: space.md, marginBottom: -space.sm }}>
            <DisplayControls />
          </View>
        ) : null}
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <T variant="muted">{greeting()}</T>
            <T variant="title">{name ? t('home.hello', { name }) : t('appName')}</T>
            <T variant="muted" style={{ marginTop: 2 }}>
              {t('tagline')}
            </T>
          </View>
          <Pressable
            onPress={() => router.push(account ? '/settings' : '/sign-in')}
            accessibilityRole="button"
            accessibilityLabel={account ? account.name : t('home.signIn')}
            style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
            {account ? (
              <Avatar name={account.name} picture={account.picture} size={44} />
            ) : (
              <View style={[styles.signIn, { borderColor: theme.border, backgroundColor: theme.surface }]}>
                <Ionicons name="person-circle-outline" size={20} color={theme.primary} />
                <T style={{ color: theme.primary, fontFamily: fonts.semibold, fontSize: 14 }}>{t('home.signIn')}</T>
              </View>
            )}
          </Pressable>
        </View>

        <View style={styles.stats}>
          <Stat label={t('home.stat.overdue')} value={count('overdue')} color={theme.urgency.overdue} icon="alert-circle" />
          <Stat label={t('home.stat.week')} value={count('week')} color={theme.urgency.week} icon="time" />
          <Stat label={t('home.stat.month')} value={count('month')} color={theme.urgency.month} icon="calendar" />
        </View>

        {drive.status === 'pending' ? (
          <Pressable
            onPress={() => saveNow(reminders, members).catch((e) => notify(e instanceof Error ? e.message : String(e)))}
            accessibilityRole="button"
            style={({ pressed }) => [styles.debits, { backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, opacity: pressed ? 0.8 : 1 }]}>
            <View style={[styles.debitsIcon, { backgroundColor: theme.primarySoft }]}>
              <Ionicons name="cloud-upload" size={18} color={theme.primary} />
            </View>
            <T style={{ flex: 1, fontFamily: fonts.semibold, color: theme.text }}>{t('drive.pendingBanner')}</T>
            <Ionicons name="chevron-forward" size={18} color={theme.primary} />
          </Pressable>
        ) : null}

        {debits.length > 0 ? (
          <Pressable
            onPress={() => router.push('/calendar')}
            accessibilityRole="link"
            style={({ pressed }) => [styles.debits, { backgroundColor: theme.primarySoft, opacity: pressed ? 0.8 : 1 }]}>
            <View style={[styles.debitsIcon, { backgroundColor: theme.surface }]}>
              <Ionicons name="business" size={18} color={theme.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <T style={{ fontFamily: fonts.semibold, color: theme.text }}>
                {t('autopay.section')} · {formatRupees(debits.reduce((s, g) => s + g.total, 0))}
              </T>
              <T variant="small" numberOfLines={1}>
                {debits
                  .filter((g) => g.bank)
                  .map((g) => `${g.bank} ${formatRupees(g.total)}`)
                  .join(' · ') || t('autopay.next30')}
              </T>
            </View>
            <Ionicons name="chevron-forward" size={18} color={theme.primary} />
          </Pressable>
        ) : null}

        {people.length > 1 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.people}>
            {people.map((m) => {
              const selected = person !== null && sameName(person, m.name);
              return (
                <Pressable
                  key={m.id}
                  onPress={() => setPerson(selected ? null : m.name)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  style={[styles.person, { opacity: person && !selected ? 0.45 : 1 }]}>
                  <View style={[styles.ring, { borderColor: selected ? m.color : 'transparent' }]}>
                    <MemberAvatar member={m} size={46} />
                  </View>
                  <T variant="small" style={{ color: theme.text, fontWeight: selected ? '700' : '500' }} numberOfLines={1}>
                    {m.name}
                  </T>
                </Pressable>
              );
            })}
            <Pressable onPress={() => router.push('/family')} accessibilityRole="button" style={styles.person}>
              <View style={[styles.ring, { borderColor: 'transparent' }]}>
                <View style={[styles.addPerson, { borderColor: theme.border }]}>
                  <Ionicons name="people" size={20} color={theme.textMuted} />
                </View>
              </View>
              <T variant="small">{t('home.people')}</T>
            </Pressable>
          </ScrollView>
        ) : null}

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
      </Screen>
      <AddFab />
    </View>
  );
}

function Stat({ label, value, color, icon }: { label: string; value: number; color: string; icon: 'alert-circle' | 'time' | 'calendar' }) {
  const theme = useTheme();
  const tint = value ? color : theme.textMuted;
  return (
    <View style={[styles.stat, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <T style={{ fontSize: 28, fontFamily: fonts.bold, color: tint }}>{value}</T>
        <Ionicons name={icon} size={18} color={tint} />
      </View>
      <T variant="small" numberOfLines={1}>
        {label}
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingTop: space.lg },
  debits: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, borderRadius: radius.md, marginTop: space.md },
  debitsIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  signIn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: space.md, paddingVertical: 8, borderRadius: radius.pill, borderWidth: 1 },
  stats: { flexDirection: 'row', gap: space.sm, marginTop: space.xl },
  stat: { flex: 1, padding: space.md, borderRadius: radius.md, borderWidth: 1, gap: 2 },
  people: { gap: space.md, paddingTop: space.lg, paddingRight: space.lg },
  person: { alignItems: 'center', gap: 4, width: 64 },
  ring: { borderWidth: 2, borderRadius: 28, padding: 2 },
  addPerson: { width: 46, height: 46, borderRadius: 23, borderWidth: 1, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
  filters: { gap: space.sm, paddingTop: space.lg, paddingRight: space.lg },
});
