import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Card, T } from '@/components/ui';
import { t } from '@/i18n';
import { getCategory } from '@/lib/categories';
import { monthNames } from '@/lib/dates';
import { formatRupees } from '@/lib/format';
import { spendNextYear } from '@/lib/spend';
import type { Reminder } from '@/lib/types';
import { fonts, radius, space, useTheme } from '@/theme';

const BAR_AREA = 96;

/** "What will the next 12 months cost?" A hero number, a month bar chart and the top categories. */
export function SpendSummary({ reminders, today }: { reminders: Reminder[]; today: string }) {
  const theme = useTheme();
  const s = spendNextYear(reminders, today);
  const [picked, setPicked] = useState<number | undefined>(undefined);

  if (s.count === 0) {
    return (
      <Card>
        <T variant="muted">{t('spend.empty')}</T>
      </Card>
    );
  }

  const max = Math.max(...s.byMonth.map((m) => m.amount), 1);
  const topMax = s.byCategory[0]?.amount ?? 1;
  const monthLabel = (key: string) => monthNames[Number(key.slice(5, 7)) - 1];
  const focus = picked !== undefined ? s.byMonth[picked] : undefined;

  return (
    <Card style={{ gap: space.lg }}>
      <View>
        <T variant="small">{t('spend.next12')}</T>
        <T style={{ fontFamily: fonts.display, fontSize: 30, color: theme.text }}>{formatRupees(s.total)}</T>
        <T variant="small">{t('spend.payments', { n: s.count, avg: formatRupees(Math.round(s.total / 12)) })}</T>
      </View>

      <View>
        <T variant="small" style={{ marginBottom: space.xs, minHeight: 18 }}>
          {focus ? `${monthLabel(focus.month)} ${focus.month.slice(0, 4)}: ${formatRupees(focus.amount)}` : t('spend.tapMonth')}
        </T>
        <View style={[styles.bars, { borderBottomColor: theme.border }]}>
          {s.byMonth.map((m, i) => (
            <Pressable
              key={m.month}
              accessibilityRole="button"
              accessibilityLabel={`${monthLabel(m.month)}: ${formatRupees(m.amount)}`}
              onPress={() => setPicked(i === picked ? undefined : i)}
              onHoverIn={() => setPicked(i)}
              style={styles.slot}>
              <View
                style={{
                  height: m.amount ? Math.max(4, (m.amount / max) * BAR_AREA) : 0,
                  width: '62%',
                  borderTopLeftRadius: 4,
                  borderTopRightRadius: 4,
                  backgroundColor: picked === undefined || picked === i ? theme.primary : theme.primarySoft,
                }}
              />
            </Pressable>
          ))}
        </View>
        <View style={styles.axis}>
          {s.byMonth.map((m, i) => (
            <T key={m.month} style={[styles.tick, { color: theme.textMuted }]}>
              {i % 2 === 0 ? monthLabel(m.month).slice(0, 3) : ''}
            </T>
          ))}
        </View>
      </View>

      <View style={{ gap: space.sm }}>
        <T variant="small" style={{ fontFamily: fonts.semibold }}>{t('spend.byCategory')}</T>
        {s.byCategory.slice(0, 5).map((c) => (
          <View key={c.category} style={{ gap: 4 }}>
            <View style={styles.catRow}>
              <T style={{ flex: 1, fontSize: 14 }}>{t(getCategory(c.category).label)}</T>
              <T style={{ fontSize: 14, fontFamily: fonts.semibold }}>{formatRupees(c.amount)}</T>
            </View>
            <View style={[styles.track, { backgroundColor: theme.surfaceAlt }]}>
              <View style={{ width: `${(c.amount / topMax) * 100}%`, height: '100%', borderRadius: radius.sm, backgroundColor: theme.primary }} />
            </View>
          </View>
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  bars: { height: BAR_AREA, flexDirection: 'row', alignItems: 'flex-end', borderBottomWidth: 1 },
  slot: { flex: 1, height: '100%', alignItems: 'center', justifyContent: 'flex-end' },
  axis: { flexDirection: 'row', marginTop: 4 },
  tick: { flex: 1, textAlign: 'center', fontSize: 11 },
  catRow: { flexDirection: 'row', alignItems: 'center' },
  track: { height: 6, borderRadius: radius.sm, overflow: 'hidden' },
});
