import Ionicons from '@expo/vector-icons/Ionicons';
import { Linking, StyleSheet, View } from 'react-native';

import { Button, Card, T, notify } from '@/components/ui';
import { t } from '@/i18n';
import { buildIcs } from '@/lib/calendar-export';
import { saveTextFile } from '@/lib/download';
import { useReminders } from '@/state/reminders-context';
import { fonts, radius, space, useTheme } from '@/theme';

const GOOGLE_IMPORT = 'https://calendar.google.com/calendar/u/0/r/settings/export';

/** "Put everything in my calendar": one .ics file for Google, Apple and Outlook. */
export function CalendarConnect() {
  const theme = useTheme();
  const { reminders } = useReminders();
  const active = reminders.filter((r) => r.status === 'active');

  const exportAll = async () => {
    if (active.length === 0) {
      notify(t('cal.empty'));
      return;
    }
    const ok = await saveTextFile('yaad-karo.ics', buildIcs(active), 'text/calendar');
    if (ok) notify(t('cal.saved', { n: active.length }));
  };

  return (
    <Card style={{ gap: space.md }}>
      <View style={styles.head}>
        <View style={[styles.icon, { backgroundColor: theme.primarySoft }]}>
          <Ionicons name="calendar-number" size={20} color={theme.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <T style={{ fontFamily: fonts.semibold, fontSize: 16 }}>{t('cal.title')}</T>
          <T variant="small">{t('cal.body')}</T>
        </View>
      </View>
      <View style={styles.row}>
        <Button label={t('cal.export', { n: active.length })} icon="download" onPress={exportAll} />
        <Button label={t('cal.openGoogle')} icon="logo-google" variant="secondary" onPress={() => Linking.openURL(GOOGLE_IMPORT)} />
      </View>
      <View style={[styles.steps, { backgroundColor: theme.surfaceAlt, borderRadius: radius.md }]}>
        <T variant="small" style={{ lineHeight: 19 }}>{t('cal.steps')}</T>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  icon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  steps: { padding: space.md },
});
