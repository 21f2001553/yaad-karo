import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Platform, TextInput, View } from 'react-native';

import { t } from '@/i18n';
import { formatDay, toDayString } from '@/lib/dates';
import { backupToDrive, driveBackupAvailable, restoreFromDrive } from '@/lib/drive-backup';
import {
  emailAlertsAvailable,
  loadEmailAlerts,
  refreshStatus,
  subscribe,
  unsubscribe,
  type EmailAlertsState,
} from '@/lib/email-alerts';
import { useAccount } from '@/state/account-context';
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

const LAST_BACKUP_KEY = 'yaadkaro:last-drive-backup';

export function DriveBackupCard() {
  const theme = useTheme();
  const { reminders, replaceAll } = useReminders();
  const family = useFamily();
  const [busy, setBusy] = useState(false);
  const [last, setLast] = useState<string | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(LAST_BACKUP_KEY).then(setLast);
  }, []);

  const backup = async () => {
    setBusy(true);
    try {
      const at = await backupToDrive(reminders, family.members);
      await AsyncStorage.setItem(LAST_BACKUP_KEY, at);
      setLast(at);
      notify(t('drive.backedUp', { n: reminders.length }));
    } catch (e) {
      notify(message(e));
    } finally {
      setBusy(false);
    }
  };

  const restore = async () => {
    setBusy(true);
    try {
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
    } catch (e) {
      notify(message(e));
    } finally {
      setBusy(false);
    }
  };

  const unavailable = !driveBackupAvailable ? (Platform.OS === 'web' ? t('drive.soon') : t('drive.nativeSoon')) : null;

  return (
    <Section title={t('drive.title')}>
      <Card style={{ gap: space.md }}>
        <T variant="muted">{t('drive.intro')}</T>
        {unavailable ? (
          <T variant="small">{unavailable}</T>
        ) : busy ? (
          <ActivityIndicator color={theme.primary} />
        ) : (
          <View style={{ gap: space.sm }}>
            <Button label={t('drive.backup')} icon="cloud-upload" onPress={backup} />
            <Button label={t('drive.restore')} variant="secondary" icon="cloud-download" onPress={restore} />
          </View>
        )}
        {last ? <T variant="small">{t('drive.lastBackup', { date: formatDay(toDayString(new Date(last)), true) })}</T> : null}
      </Card>
    </Section>
  );
}
