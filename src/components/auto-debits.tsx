import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Card, CategoryIcon, T } from '@/components/ui';
import { t } from '@/i18n';
import { autoDebitsByBank } from '@/lib/autopay';
import { formatDay } from '@/lib/dates';
import { formatRupees } from '@/lib/format';
import type { Reminder } from '@/lib/types';
import { fonts, radius, space, useTheme } from '@/theme';

/** "Which account needs money, and by when?" Auto-debits in the next 30 days, one card per bank. */
export function AutoDebits({ reminders, today }: { reminders: Reminder[]; today: string }) {
  const theme = useTheme();
  const groups = autoDebitsByBank(reminders, today, 30);

  if (groups.length === 0) {
    return (
      <Card style={{ flexDirection: 'row', gap: space.md, alignItems: 'center' }}>
        <View style={[styles.bankIcon, { backgroundColor: theme.primarySoft }]}>
          <Ionicons name="repeat" size={20} color={theme.primary} />
        </View>
        <T variant="muted" style={{ flex: 1, lineHeight: 21 }}>
          {t('autopay.empty')}
        </T>
      </Card>
    );
  }

  return (
    <View style={{ gap: space.md }}>
      <View style={[styles.note, { backgroundColor: theme.accentSoft }]}>
        <Ionicons name="wallet" size={18} color={theme.accent} />
        <T variant="small" style={{ flex: 1, color: theme.text, lineHeight: 19 }}>
          {t('autopay.check')}
        </T>
      </View>
      {groups.map((g) => (
        <Card key={g.bank || '-'} style={{ gap: space.md }}>
          <View style={styles.head}>
            <View style={[styles.bankIcon, { backgroundColor: g.bank ? theme.primarySoft : theme.surfaceAlt }]}>
              <Ionicons name="business" size={20} color={g.bank ? theme.primary : theme.textMuted} />
            </View>
            <View style={{ flex: 1 }}>
              <T style={{ fontFamily: fonts.bold, fontSize: 16, color: theme.text }} numberOfLines={1}>
                {g.bank || t('autopay.noBank')}
              </T>
              <T variant="small">
                {t('autopay.next30')} · {g.debits.length === 1 ? t('autopay.count.one') : t('autopay.count.n', { n: g.debits.length })}
              </T>
            </View>
            <T style={{ fontFamily: fonts.display, fontSize: 20, color: theme.text }}>{formatRupees(g.total)}</T>
          </View>

          {g.total > 0 ? (
            <View style={[styles.keep, { backgroundColor: theme.primarySoft }]}>
              <Ionicons name="alarm" size={16} color={theme.primary} />
              <T variant="small" style={{ color: theme.primary, fontFamily: fonts.semibold, flex: 1 }}>
                {t('autopay.keep', { amount: formatRupees(g.total), date: formatDay(g.firstDate) })}
              </T>
            </View>
          ) : null}

          <View>
            {g.debits.map((d, i) => (
              <Pressable
                key={`${d.reminder.id}-${d.date}`}
                onPress={() => router.push({ pathname: '/reminder/[id]', params: { id: d.reminder.id } })}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.row,
                  { borderTopColor: theme.border, borderTopWidth: i === 0 ? 0 : 1, opacity: pressed ? 0.7 : 1 },
                ]}>
                <CategoryIcon id={d.reminder.category} size={32} />
                <View style={{ flex: 1 }}>
                  <T style={{ fontWeight: '600', color: theme.text }} numberOfLines={1}>
                    {d.reminder.title}
                  </T>
                  <T variant="small">{formatDay(d.date, true)}</T>
                </View>
                <T style={{ fontFamily: fonts.semibold, color: d.amount ? theme.text : theme.textMuted, fontSize: d.amount ? 15 : 12 }}>
                  {d.amount ? formatRupees(d.amount) : t('autopay.noAmount')}
                </T>
              </Pressable>
            ))}
          </View>
        </Card>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  bankIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  keep: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.md, paddingVertical: space.sm, borderRadius: radius.md },
  note: { flexDirection: 'row', alignItems: 'flex-start', gap: space.sm, padding: space.md, borderRadius: radius.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm },
});
