import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { t } from '@/i18n';
import { formatDay } from '@/lib/dates';
import { dueLabel, formatRupees } from '@/lib/format';
import { urgencyOf } from '@/lib/reminders';
import type { Reminder } from '@/lib/types';
import { radius, space, useTheme } from '@/theme';
import { CategoryIcon, T } from './ui';

export function ReminderCard({
  reminder: r,
  today,
  onRenew,
}: {
  reminder: Reminder;
  today: string;
  onRenew?: () => void;
}) {
  const theme = useTheme();
  const urgency = urgencyOf(r, today);
  const color = theme.urgency[urgency];
  const autoTag = r.autoPay ? (r.payFrom ? t('autopay.tag', { bank: r.payFrom }) : t('autopay.tagNoBank')) : null;
  const meta = [r.person, r.provider, r.amount ? formatRupees(r.amount) : null, autoTag].filter(Boolean).join(' · ');

  return (
    <Pressable
      onPress={() => router.push({ pathname: '/reminder/[id]', params: { id: r.id } })}
      accessibilityRole="button"
      accessibilityLabel={`${r.title}, ${dueLabel(r, today)}`}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: theme.surface, borderColor: theme.border, opacity: pressed ? 0.85 : 1 },
      ]}>
      <View style={[styles.bar, { backgroundColor: color }]} />
      <CategoryIcon id={r.category} />
      <View style={{ flex: 1, gap: 2 }}>
        <T style={{ fontWeight: '700', textDecorationLine: r.status === 'done' ? 'line-through' : 'none' }} numberOfLines={1}>
          {r.title}
        </T>
        {meta ? (
          <T variant="small" numberOfLines={1}>
            {meta}
          </T>
        ) : null}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}>
          <T variant="small" style={{ color, fontWeight: '700' }}>
            {dueLabel(r, today)}
          </T>
          <T variant="small">· {formatDay(r.dueDate)}</T>
        </View>
      </View>
      {onRenew && r.status === 'active' ? (
        <Pressable
          onPress={onRenew}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={t('detail.renewed')}
          style={({ pressed }) => [styles.renew, { borderColor: theme.border, opacity: pressed ? 0.6 : 1 }]}>
          <Ionicons name="checkmark" size={20} color={theme.urgency.later} />
        </Pressable>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    paddingLeft: space.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    overflow: 'hidden',
  },
  bar: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 5 },
  renew: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
