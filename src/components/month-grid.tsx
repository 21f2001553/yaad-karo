import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';

import { monthGrid, monthNames, parseDay, weekdayNames } from '@/lib/dates';
import { radius, useTheme } from '@/theme';
import { T } from './ui';

export interface MonthRef {
  year: number;
  month: number; // 0-11
}

export function shiftMonth(m: MonthRef, by: number): MonthRef {
  const d = new Date(m.year, m.month + by, 1);
  return { year: d.getFullYear(), month: d.getMonth() };
}

export function monthOf(day: string): MonthRef {
  const d = parseDay(day);
  return { year: d.getFullYear(), month: d.getMonth() };
}

/**
 * A month calendar used both for the Calendar tab and as the date picker on
 * the add screen, so it behaves the same on Android, iOS and the web.
 */
export function MonthGrid({
  month,
  onMonthChange,
  selected,
  onSelect,
  today,
  dots,
  showYearJump,
}: {
  month: MonthRef;
  onMonthChange: (m: MonthRef) => void;
  selected?: string;
  onSelect: (day: string) => void;
  today: string;
  /** Up to three coloured dots per day. */
  dots?: Record<string, string[]>;
  showYearJump?: boolean;
}) {
  const theme = useTheme();
  const cells = monthGrid(month.year, month.month);
  const monthPrefix = `${month.year}-${String(month.month + 1).padStart(2, '0')}`;

  const navButton = (icon: 'chevron-back' | 'chevron-forward' | 'play-back' | 'play-forward', by: number, label: string) => (
    <Pressable
      onPress={() => onMonthChange(shiftMonth(month, by))}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.nav, { backgroundColor: theme.surfaceAlt, opacity: pressed ? 0.6 : 1 }]}>
      <Ionicons name={icon} size={icon.startsWith('play') ? 14 : 18} color={theme.text} />
    </Pressable>
  );

  return (
    <View>
      <View style={styles.header}>
        <View style={styles.navGroup}>
          {showYearJump ? navButton('play-back', -12, 'Previous year') : null}
          {navButton('chevron-back', -1, 'Previous month')}
        </View>
        <T variant="heading">
          {monthNames[month.month]} {month.year}
        </T>
        <View style={styles.navGroup}>
          {navButton('chevron-forward', 1, 'Next month')}
          {showYearJump ? navButton('play-forward', 12, 'Next year') : null}
        </View>
      </View>
      <View style={styles.row}>
        {weekdayNames.map((w) => (
          <View key={w} style={styles.weekday}>
            <T variant="small" style={{ fontWeight: '600' }}>
              {w.slice(0, 2)}
            </T>
          </View>
        ))}
      </View>
      {[0, 1, 2, 3, 4, 5].map((week) => (
        <View key={week} style={styles.row}>
          {cells.slice(week * 7, week * 7 + 7).map((day) => {
            const inMonth = day.startsWith(monthPrefix);
            const isSelected = day === selected;
            const isToday = day === today;
            const dayDots = dots?.[day] ?? [];
            return (
              <Pressable
                key={day}
                onPress={() => onSelect(day)}
                accessibilityRole="button"
                accessibilityLabel={day}
                accessibilityState={{ selected: isSelected }}
                style={styles.cell}>
                <View
                  style={[
                    styles.dayCircle,
                    isSelected && { backgroundColor: theme.primary },
                    !isSelected && isToday && { borderWidth: 1.5, borderColor: theme.primary },
                  ]}>
                  <T
                    style={{
                      fontSize: 15,
                      fontWeight: isToday || isSelected ? '700' : '400',
                      color: isSelected ? theme.primaryText : inMonth ? theme.text : theme.textMuted,
                      opacity: inMonth ? 1 : 0.45,
                    }}>
                    {Number(day.slice(8))}
                  </T>
                </View>
                <View style={styles.dots}>
                  {dayDots.slice(0, 3).map((c, i) => (
                    <View key={i} style={[styles.dot, { backgroundColor: c }]} />
                  ))}
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  navGroup: { flexDirection: 'row', gap: 6 },
  nav: { width: 34, height: 34, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row' },
  weekday: { flex: 1, alignItems: 'center', paddingBottom: 4 },
  cell: { flex: 1, alignItems: 'center', paddingVertical: 3, minHeight: 44 },
  dayCircle: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  dots: { flexDirection: 'row', gap: 2, height: 6, marginTop: 1 },
  dot: { width: 5, height: 5, borderRadius: 3 },
});
