import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Platform, TextInput, View } from 'react-native';

import { t } from '@/i18n';
import { formatDay, toDayString } from '@/lib/dates';
import { driveBackupAvailable, restoreFromDrive } from '@/lib/drive-backup';
import {
  emailAlertsAvailable,
  loadEmailAlerts,
  refreshStatus,
  subscribe,
  unsubscribe,
  type EmailAlertsState,
} from '@/lib/email-alerts';
import { useAccount } from '@/state/account-context';
import { linkDrive, saveNow, useDriveSync } from '@/state/drive-autosync';
import { useFamily } from '@/state/family-context';
import { useReminders } from '@/state/reminders-context';
import { radius, space, useTheme } from '@/theme';
import { Button, Card, Section, T, confirmAction, notify } from './ui';

function message(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

export function EmailAlertsCard() {
  const theme = useTheme();
  const { reminders } = useReminders();
  const { account } = useAccount();
  const [state, setState] = useState<EmailAlertsState | null>(null);
  // Until the person types, the signed-in Google email is filled in.
  const [typed, setEmail] = useState<string | null>(null);
  const email = typed ?? account?.email ?? '';
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(() => {
    if (!emailAlertsAvailable) return;
    loadEmailAlerts().then(async (s) => setState(s && !s.verified ? await refreshStatus(s) : s));
  }, []);
  useFocusEffect(refresh);

  const turnOn = async () => {
    setBusy(true);
    try {
      const s = await subscribe(email.trim(), reminders);
      setState(s);
      notify(t('email.sent', { email: s.email }));
    } catch (e) {
      notify(message(e));
    } finally {
      setBusy(false);
    }
  };

  const check = async () => {
    if (!state) return;
    setBusy(true);
    setState(await refreshStatus(state));
    setBusy(false);
  };

  return (
    <Section title={t('email.title')}>
      <Card style={{ gap: space.md }}>
        {!emailAlertsAvailable ? (
          <T variant="muted">{t('email.soon')}</T>
        ) : !state ? (
          <>
            <T variant="muted">{t('email.intro')}</T>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder={t('email.placeholder')}
              placeholderTextColor={theme.textMuted}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              style={{
                borderWidth: 1,
                borderColor: theme.border,
                borderRadius: radius.md,
                paddingHorizontal: space.lg,
                paddingVertical: 12,
                fontSize: 16,
                color: theme.text,
                backgroundColor: theme.background,
              }}
            />
            {busy ? <ActivityIndicator color={theme.primary} /> : <Button label={t('email.turnOn')} icon="mail" onPress={turnOn} />}
          </>
        ) : (
          <>
            <T>{state.verified ? t('email.on', { email: state.email }) : t('email.pending', { email: state.email })}</T>
            {!state.verified ? (
              busy ? (
                <ActivityIndicator color={theme.primary} />
              ) : (
                <Button label={t('email.checkAgain')} variant="secondary" icon="refresh" onPress={check} />
              )
            ) : null}
            <Button
              label={t('email.turnOff')}
              variant="ghost"
              icon="notifications-off"
              onPress={() =>
                confirmAction(t('email.offConfirm'), t('email.turnOff'), async () => {
                  await unsubscribe(state);
                  setState(null);
                }, t('common.cancel'))
              }
            />
          </>
        )}
      </Card>
    </Section>
  );
}

export function DriveBackupCard() {
  const theme = useTheme();
  const { reminders, replaceAll } = useReminders();
  const family = useFamily();
  const { account } = useAccount();
  const sync = useDriveSync();
  const [busy, setBusy] = useState(false);

  const google = account?.provider === 'google';
  const autoOn = google && sync.linked === account?.email;

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      notify(message(e));
    } finally {
      setBusy(false);
    }
  };

  const turnOn = () =>
    run(async () => {
      if (!account) return;
      const lists = { reminders, replaceReminders: replaceAll, family: family.members, replaceFamily: family.replaceAll };
      const { added } = await linkDrive(lists, account.email, false);
      notify(added > 0 ? t('drive.linked', { n: added }) : t('drive.autoOn'));
    });

  const backup = () =>
    run(async () => {
      await saveNow(reminders, family.members);
      notify(t('drive.backedUp', { n: reminders.length }));
    });

  const restore = () =>
    run(async () => {
      const data = await restoreFromDrive();
      if (!data) {
        notify(t('drive.noBackup'));
        return;
      }
      const date = formatDay(toDayString(new Date(data.exportedAt)));
      const apply = () => {
        replaceAll(data.reminders);
        if (data.family?.length) family.replaceAll(data.family);
        notify(t('drive.restored', { n: data.reminders.length }));
      };
      if (reminders.length === 0) apply();
      else
        confirmAction(
          t('drive.restoreConfirm', { current: reminders.length, n: data.reminders.length, date }),
          t('drive.restore'),
          apply,
          t('common.cancel'),
        );
    });

  const unavailable = !driveBackupAvailable ? (Platform.OS === 'web' ? t('drive.soon') : t('drive.nativeSoon')) : null;
  const status =
    sync.status === 'saving'
      ? t('drive.saving')
      : sync.status === 'pending'
        ? t('drive.pending')
        : sync.status === 'error'
          ? t('drive.error')
          : t('drive.autoOn');

  return (
    <Section title={t('drive.title')}>
      <Card style={{ gap: space.md }}>
        <T variant="muted">{t('drive.intro')}</T>
        {unavailable ? (
          <T variant="small">{unavailable}</T>
        ) : (
          <>
            {autoOn ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
                <Ionicons
                  name={sync.status === 'pending' || sync.status === 'error' ? 'cloud-offline' : 'cloud-done'}
                  size={20}
                  color={sync.status === 'pending' || sync.status === 'error' ? theme.urgency.week : theme.primary}
                />
                <T variant="small" style={{ flex: 1, color: theme.text }}>
                  {status}
                </T>
              </View>
            ) : !google ? (
              <T variant="small">{t('drive.autoGoogleOnly')}</T>
            ) : null}
            {busy ? (
              <ActivityIndicator color={theme.primary} />
            ) : (
              <View style={{ gap: space.sm }}>
                {google && !autoOn ? <Button label={t('drive.autoTurnOn')} icon="sync" onPress={turnOn} /> : null}
                {autoOn && sync.status === 'pending' ? <Button label={t('drive.saveNow')} icon="cloud-upload" onPress={backup} /> : null}
                {!autoOn ? <Button label={t('drive.backup')} icon="cloud-upload" variant={google ? 'secondary' : 'primary'} onPress={backup} /> : null}
                <Button label={t('drive.restore')} variant="secondary" icon="cloud-download" onPress={restore} />
              </View>
            )}
          </>
        )}
        {sync.last ? <T variant="small">{t('drive.lastBackup', { date: formatDay(toDayString(new Date(sync.last)), true) })}</T> : null}
      </Card>
    </Section>
  );
}
