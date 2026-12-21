// Must run before anything reads saved data: brings reminders over from the old web address.
import '@/lib/move-in';
import {
  Poppins_600SemiBold,
  Poppins_700Bold,
  Poppins_800ExtraBold,
} from '@expo-google-fonts/poppins';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { FeedbackHost } from '@/components/feedback-host';
import { t } from '@/i18n';
import { configureNotifications, onNotificationOpened } from '@/lib/notifications';
import { registerServiceWorker } from '@/lib/pwa';
import { AccountProvider } from '@/state/account-context';
import { DriveAutoBackup } from '@/state/drive-autosync';
import { EmailAlertsSync } from '@/state/email-alerts-sync';
import { FamilyProvider } from '@/state/family-context';
import { FamilyShareProvider } from '@/state/family-share';
import { LocaleProvider, useLocale } from '@/state/locale-context';
import { RemindersProvider } from '@/state/reminders-context';
import { useScheme } from '@/state/theme-mode';
import { useTheme } from '@/theme';

// Deep links (for example tapping an alert) still get a back button to Home.
export const unstable_settings = { initialRouteName: '(tabs)' };

export default function RootLayout() {
  return (
    <LocaleProvider>
      <AppShell />
    </LocaleProvider>
  );
}

function AppShell() {
  const { locale } = useLocale();
  const scheme = useScheme();
  const theme = useTheme();
  // Headings use Poppins; text falls back to the system font while it loads.
  useFonts({ Poppins_600SemiBold, Poppins_700Bold, Poppins_800ExtraBold });

  useEffect(() => {
    configureNotifications().catch(() => undefined);
    registerServiceWorker();
    // Tapping an alert opens that reminder.
    return onNotificationOpened((id) => router.push({ pathname: '/reminder/[id]', params: { id } }));
  }, []);

  const navTheme = scheme === 'dark' ? DarkTheme : DefaultTheme;

  return (
    <SafeAreaProvider>
      <ThemeProvider
        value={{
          ...navTheme,
          colors: {
            ...navTheme.colors,
            primary: theme.primary,
            background: theme.background,
            card: theme.surface,
            text: theme.text,
            border: theme.border,
          },
        }}>
        <AccountProvider>
          <FamilyProvider>
            <RemindersProvider>
              <FamilyShareProvider>
              <EmailAlertsSync />
              <DriveAutoBackup />
              <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
              <Stack key={locale} screenOptions={{ headerShadowVisible: false, headerStyle: { backgroundColor: theme.background } }}>
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                <Stack.Screen name="reminder/new" options={{ title: t('form.newTitle'), presentation: 'modal' }} />
                <Stack.Screen name="reminder/[id]" options={{ title: '' }} />
                <Stack.Screen name="reminder/edit/[id]" options={{ title: t('form.editTitle'), presentation: 'modal' }} />
                <Stack.Screen name="family/[id]" options={{ title: '' }} />
                <Stack.Screen name="about" options={{ title: t('tab.about') }} />
                <Stack.Screen name="features" options={{ title: t('features.nav') }} />
                <Stack.Screen name="join" options={{ title: t('share.joinTitle') }} />
                <Stack.Screen name="premium" options={{ title: t('premium.badge') }} />
                <Stack.Screen name="support" options={{ title: t('support.nav') }} />
                <Stack.Screen name="privacy" options={{ title: t('legal.privacy') }} />
                <Stack.Screen name="terms" options={{ title: t('legal.terms') }} />
                <Stack.Screen name="acknowledgements" options={{ title: t('legal.acks') }} />
                <Stack.Screen name="sign-in" options={{ headerShown: false, presentation: 'modal' }} />
              </Stack>
              <FeedbackHost />
              </FamilyShareProvider>
            </RemindersProvider>
          </FamilyProvider>
        </AccountProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
