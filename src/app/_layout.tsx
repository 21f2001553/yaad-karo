import { DarkTheme, DefaultTheme, Stack, ThemeProvider, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { t } from '@/i18n';
import { configureNotifications, onNotificationOpened } from '@/lib/notifications';
import { EmailAlertsSync } from '@/state/email-alerts-sync';
import { RemindersProvider } from '@/state/reminders-context';
import { useTheme } from '@/theme';

// Deep links (for example tapping an alert) still get a back button to Home.
export const unstable_settings = { initialRouteName: '(tabs)' };

export default function RootLayout() {
  const scheme = useColorScheme();
  const theme = useTheme();

  useEffect(() => {
    configureNotifications().catch(() => undefined);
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
        <RemindersProvider>
          <EmailAlertsSync />
          <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
          <Stack screenOptions={{ headerShadowVisible: false, headerStyle: { backgroundColor: theme.background } }}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="reminder/new" options={{ title: t('form.newTitle'), presentation: 'modal' }} />
            <Stack.Screen name="reminder/[id]" options={{ title: '' }} />
            <Stack.Screen name="reminder/edit/[id]" options={{ title: t('form.editTitle'), presentation: 'modal' }} />
          </Stack>
        </RemindersProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
