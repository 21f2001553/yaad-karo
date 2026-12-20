import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import Constants from 'expo-constants';
import { Linking, Platform, View } from 'react-native';

import { Avatar, GoogleButton } from '@/components/brand';
import { FULL_LOCALES } from '@/components/display-controls';
import { LegalLinks } from '@/components/legal-links';
import { ProfileEditor } from '@/components/profile-editor';
import { DriveBackupCard, EmailAlertsCard } from '@/components/settings-cloud';
import { Button, Card, Chip, Screen, Section, T, confirmAction, notify } from '@/components/ui';
import { FEEDBACK_URL, REPO_URL } from '@/config';
import { LINKEDIN_URL } from '@/lib/support';
import { LOCALES, t } from '@/i18n';
import {
  getPermission,
  notificationsSupported,
  requestPermission,
  scheduledCount,
  sendTestNotification,
  type PermissionState,
} from '@/lib/notifications';
import { useAccount } from '@/state/account-context';
import { useFamily } from '@/state/family-context';
import { useLocale } from '@/state/locale-context';
import { setThemeMode, useScheme } from '@/state/theme-mode';
import { useReminders } from '@/state/reminders-context';
import { forgetDrive, relinkDrive, useDriveSync } from '@/state/drive-autosync';
import { useFamilyShare } from '@/state/family-share';
import { deleteDriveBackup, driveBackupAvailable } from '@/lib/drive-backup';
import { loadEmailAlerts, unsubscribe } from '@/lib/email-alerts';
import { useAddSamples } from '@/state/use-samples';
import { space } from '@/theme';

export default function SettingsScreen() {
  const { locale, change } = useLocale();
  const scheme = useScheme();
  const { clearAll, resync, reminders } = useReminders();
  const addSamples = useAddSamples();
  const { account, signOut } = useAccount();
  const family = useFamily();
  const familyShare = useFamilyShare();
  const driveSync = useDriveSync();
  const [permission, setPermission] = useState<PermissionState>('undetermined');
  const [scheduled, setScheduled] = useState(0);
  const [editing, setEditing] = useState(false);

  const refresh = useCallback(() => {
    getPermission().then(setPermission);
    scheduledCount().then(setScheduled);
  }, []);

  useFocusEffect(refresh);

  const enable = async () => {
    const state = await requestPermission();
    setPermission(state);
    if (state === 'granted') setScheduled(await resync());
    else Linking.openSettings().catch(() => undefined);
  };

  /** Removes everything the account has, here and on our services, then signs out. */
  const deleteAccount = async () => {
    let driveLeft = false;
    if (account?.provider === 'google' && driveBackupAvailable) {
      try {
        await deleteDriveBackup();
      } catch {
        driveLeft = true;
      }
    }
    const alerts = await loadEmailAlerts().catch(() => null);
    if (alerts) await unsubscribe(alerts);
    if (familyShare.share) await familyShare.leave().catch(() => undefined);
    await forgetDrive();
    clearAll();
    family.replaceAll([]);
    await AsyncStorage.removeItem('yaadkaro:premium-waitlist').catch(() => undefined);
    signOut(true);
    notify(driveLeft ? t('account.deletedDriveLeft') : t('account.deleted'));
    router.replace('/');
  };

  /** Back to a clean start: no reminders or family here or in Drive, English and light. Stays signed in. */
  const resetApp = async () => {
    if (driveSync.linked && driveBackupAvailable) await deleteDriveBackup().catch(() => undefined);
    await forgetDrive();
    if (account?.provider === 'google' && driveSync.linked) {
      // Keep automatic backup on for what they add next.
      await relinkDrive(account.email);
    }
    clearAll();
    family.replaceAll([]);
    setThemeMode('light');
    change('en');
    notify(t('settings.resetDone'));
    router.replace('/');
  };

  const test = async () => {
    const ok = await sendTestNotification();
    if (ok) notify(t('settings.notifications.testSent'));
    refresh();
  };

  return (
    <Screen>
      <View style={{ paddingTop: space.lg }}>
        <T variant="title">{t('tab.settings')}</T>
      </View>

      <Section title={t('account.title')}>
        <Card style={{ gap: space.md }}>
          {account && editing ? (
            <ProfileEditor onDone={() => setEditing(false)} />
          ) : account ? (
            <>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
                <Avatar name={account.name} picture={account.picture} size={48} />
                <View style={{ flex: 1 }}>
                  <T style={{ fontWeight: '700' }}>{account.name}</T>
                  <T variant="small">{account.email}</T>
                  <T variant="small">{account.provider === 'email' ? t('account.signedInEmail') : t('account.signedIn')}</T>
                </View>
              </View>
              <Button label={t('profile.edit')} variant="secondary" icon="create-outline" onPress={() => setEditing(true)} />
              <Button
                label={t('account.signOut')}
                variant="ghost"
                icon="log-out-outline"
                onPress={() => confirmAction(t('account.signOutConfirm'), t('account.signOut'), () => signOut(), t('common.cancel'))}
              />
              <Button
                label={t('account.delete')}
                variant="danger"
                icon="trash-outline"
                onPress={() => confirmAction(t('account.deleteConfirm'), t('account.delete'), deleteAccount, t('common.cancel'))}
              />
            </>
          ) : (
            <>
              <T variant="muted">{t('account.guest')}</T>
              <GoogleButton onPress={() => router.push('/sign-in')} label={t('account.signIn')} />
            </>
          )}
        </Card>
      </Section>

      <Section title={t('settings.notifications')}>
        <Card style={{ gap: space.md }}>
          {notificationsSupported ? (
            <>
              <T>{permission === 'granted' ? t('settings.notifications.on') : t('settings.notifications.off')}</T>
              {permission === 'granted' ? (
                <T variant="small">{t('settings.notifications.scheduled', { n: scheduled })}</T>
              ) : (
                <Button label={t('settings.notifications.enable')} icon="notifications" onPress={enable} />
              )}
              <Button label={t('settings.notifications.test')} variant="secondary" icon="paper-plane" onPress={test} />
              <T variant="small">{t('settings.battery')}</T>
            </>
          ) : (
            <T variant="muted">{t('settings.notifications.web')}</T>
          )}
        </Card>
      </Section>

      <EmailAlertsCard />

      <Section title={t('premium.title')}>
        <Card style={{ gap: space.md }}>
          <T variant="muted">{t('premium.settingsBody')}</T>
          <Button label={t('premium.open')} icon="logo-whatsapp" variant="secondary" onPress={() => router.push('/premium')} />
        </Card>
      </Section>
      <DriveBackupCard />

      <Section title={t('settings.language')}>
        <Card style={{ gap: space.md }}>
          <View style={{ flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' }}>
            {LOCALES.map((l) => (
              <Chip key={l.id} label={l.label} selected={locale === l.id} onPress={() => change(l.id)} />
            ))}
          </View>
          <T variant="small">{t('settings.language.body')}</T>
          {!FULL_LOCALES.includes(locale) ? <T variant="small">{t('lang.partial')}</T> : null}
        </Card>
      </Section>

      <Section title={t('settings.theme')}>
        <Card style={{ flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' }}>
          <Chip label={t('theme.light')} icon="sunny" selected={scheme === 'light'} onPress={() => setThemeMode('light')} />
          <Chip label={t('theme.dark')} icon="moon" selected={scheme === 'dark'} onPress={() => setThemeMode('dark')} />
        </Card>
      </Section>

      <Section title={t('settings.data')}>
        <Card style={{ gap: space.md }}>
          <T variant="muted">{t('settings.data.private')}</T>
          <Button label={t('settings.data.sample')} variant="secondary" icon="flask" onPress={addSamples} />
          <Button
            label={t('settings.reset')}
            variant="secondary"
            icon="refresh"
            onPress={() => confirmAction(t('settings.resetConfirm'), t('settings.reset'), resetApp, t('common.cancel'))}
          />
          {reminders.length > 0 ? (
            <Button
              label={t('settings.data.clear')}
              variant="danger"
              icon="trash"
              onPress={() =>
                confirmAction(
                  t('settings.data.clearConfirm'),
                  t('common.delete'),
                  () => {
                    clearAll();
                    family.replaceAll([]);
                  },
                  t('common.cancel'),
                )
              }
            />
          ) : null}
        </Card>
      </Section>

      <Section title={t('settings.about')}>
        <Card style={{ gap: space.md }}>
          <T variant="muted">{t('settings.about.body')}</T>
          <Button label={t('settings.about.open')} variant="secondary" icon="information-circle" onPress={() => router.push('/about')} />
          <Button label={t('features.nav')} variant="secondary" icon="sparkles" onPress={() => router.push('/features')} />
          <Button label={t('support.nav')} variant="secondary" icon="cafe" onPress={() => router.push('/support')} />
          <Button label="LinkedIn" variant="ghost" icon="logo-linkedin" onPress={() => Linking.openURL(LINKEDIN_URL)} />
          <LegalLinks />
          <Button label={t('settings.feedback')} variant="secondary" icon="chatbubble-ellipses" onPress={() => Linking.openURL(feedbackUrl())} />
          <Button label={t('settings.about.source')} variant="ghost" icon="logo-github" onPress={() => Linking.openURL(REPO_URL)} />
        </Card>
      </Section>
    </Screen>
  );
}

/** The feedback form, with the app version and device filled in when it is our GitHub form. */
function feedbackUrl(): string {
  if (!FEEDBACK_URL.includes('github.com')) return FEEDBACK_URL;
  const device = Platform.OS === 'web' ? 'Website' : `${Platform.OS === 'ios' ? 'iPhone' : 'Android'} ${Platform.Version}`;
  const version = Constants.expoConfig?.version ?? '';
  return `${FEEDBACK_URL}&device=${encodeURIComponent(device)}&version=${encodeURIComponent(version)}`;
}
