import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Linking, StyleSheet, View } from 'react-native';

import { Button, Card, CategoryIcon, Screen, Section, T, confirmAction, notify } from '@/components/ui';
import { t } from '@/i18n';
import { googleCalendarUrl } from '@/lib/calendar-export';
import { getCategory } from '@/lib/categories';
import { formatDay, toDayString } from '@/lib/dates';
import { alertLabel, dueLabel, formatRupees, repeatLabel } from '@/lib/format';
import { ALERT_HOUR, notificationsSupported } from '@/lib/notifications';
import { plannedAlertsFor, urgencyOf } from '@/lib/reminders';
import { useReminders } from '@/state/reminders-context';
import { radius, space, useTheme } from '@/theme';

export default function ReminderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const { get, today, renew, setStatus, remove } = useReminders();
  const r = get(id);

  if (!r) {
    return (
      <Screen edges={['bottom']}>
        <T variant="muted" style={{ marginTop: space.xl }}>
          {t('detail.notFound')}
        </T>
      </Screen>
    );
  }

  const cat = getCategory(r.category);
  const urgency = urgencyOf(r, today);
  const color = theme.urgency[urgency];
  const alerts = plannedAlertsFor(r, new Date(), ALERT_HOUR).slice(0, 6);

  const onRenew = () => {
    const next = renew(r.id);
    if (next && next.status === 'active') notify(t('detail.renewedToast', { date: formatDay(next.dueDate) }));
  };

  const share = () => {
    const text = encodeURIComponent(t('detail.shareText', { title: r.title, date: formatDay(r.dueDate) }));
    Linking.openURL(`https://wa.me/?text=${text}`).catch(() => undefined);
  };

  const rows: [string, string | undefined][] = [
    [t('detail.for'), r.person],
    [t('detail.repeats'), repeatLabel(r.repeat)],
    [t('form.alerts'), [...r.alertDays].sort((a, b) => b - a).map(alertLabel).join(', ') || undefined],
    [t('detail.amount'), r.amount ? formatRupees(r.amount) : undefined],
    [t('detail.provider'), r.provider],
    [t('autopay.from'), r.autoPay ? r.payFrom || t('autopay.noBank') : undefined],
    [t('detail.notes'), r.notes],
    [t('detail.lastRenewed'), r.lastRenewedAt ? formatDay(toDayString(new Date(r.lastRenewedAt))) : undefined],
  ];

  return (
    <Screen edges={['bottom']}>
      <Stack.Screen options={{ title: t(cat.label) }} />
      <View style={[styles.hero, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <CategoryIcon id={r.category} size={56} />
        <T variant="title" style={{ textAlign: 'center' }}>
          {r.title}
        </T>
        <View style={[styles.badge, { backgroundColor: color + '22' }]}>
          <T style={{ color, fontWeight: '700' }}>{dueLabel(r, today)}</T>
        </View>
        <T variant="muted">{formatDay(r.dueDate, true)}</T>
      </View>

      <View style={{ gap: space.sm, marginTop: space.lg }}>
        {r.status === 'active' ? (
          <Button
            label={r.repeat.kind === 'none' ? t('detail.markDone') : t('detail.renewed')}
            icon="checkmark-circle"
            onPress={onRenew}
          />
        ) : (
          <Button label={t('detail.reopen')} icon="refresh" variant="secondary" onPress={() => setStatus(r.id, 'active')} />
        )}
        <View style={{ flexDirection: 'row', gap: space.sm }}>
          <Button
            label={t('detail.edit')}
            icon="create"
            variant="secondary"
            style={{ flex: 1 }}
            onPress={() => router.push({ pathname: '/reminder/edit/[id]', params: { id: r.id } })}
          />
          <Button label="WhatsApp" icon="logo-whatsapp" variant="secondary" style={{ flex: 1 }} onPress={share} />
        </View>
        {r.status === 'active' ? (
          <Button
            label={t('cal.addOne')}
            icon="calendar"
            variant="secondary"
            onPress={() => Linking.openURL(googleCalendarUrl(r)).catch(() => undefined)}
          />
        ) : null}
      </View>

      <Section title={t('detail.details')}>
        <Card style={{ gap: space.md }}>
          {rows
            .filter(([, v]) => v)
            .map(([k, v]) => (
              <View key={k} style={styles.row}>
                <T variant="muted" style={{ width: 110 }}>
                  {k}
                </T>
                <T style={{ flex: 1 }}>{v}</T>
              </View>
            ))}
        </Card>
      </Section>

      {notificationsSupported && r.status === 'active' ? (
        <Section title={t('detail.upcomingAlerts')}>
          <Card style={{ gap: space.sm }}>
            {alerts.length === 0 ? (
              <T variant="muted">{t('detail.noAlerts')}</T>
            ) : (
              alerts.map((a) => (
                <T key={a.key} variant="muted">
                  {formatDay(toDayString(a.fireAt), true)}, {String(ALERT_HOUR).padStart(2, '0')}:00
                </T>
              ))
            )}
          </Card>
        </Section>
      ) : null}

      <Button
        label={t('detail.delete')}
        icon="trash"
        variant="danger"
        style={{ marginTop: space.xxl }}
        onPress={() =>
          confirmAction(
            t('detail.deleteConfirm'),
            t('common.delete'),
            () => {
              remove(r.id);
              router.back();
            },
            t('common.cancel'),
          )
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    gap: space.sm,
    padding: space.xl,
    borderRadius: radius.lg,
    borderWidth: 1,
    marginTop: space.lg,
  },
  badge: { paddingHorizontal: space.md, paddingVertical: 6, borderRadius: radius.pill },
  row: { flexDirection: 'row', gap: space.md },
});
