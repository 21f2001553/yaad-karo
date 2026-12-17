import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { REPO_URL } from '@/config';
import { LINKEDIN_URL } from '@/lib/support';
import { t } from '@/i18n';
import { useAccount } from '@/state/account-context';
import { fonts, radius, space, useTheme } from '@/theme';
import { Avatar, Wordmark } from './brand';
import { DisplayControls } from './display-controls';
import { LegalLinks } from './legal-links';
import type { IconName } from './ui';

const ICONS: Record<string, [IconName, IconName]> = {
  index: ['home', 'home-outline'],
  calendar: ['calendar', 'calendar-outline'],
  family: ['people', 'people-outline'],
  settings: ['settings', 'settings-outline'],
};

/** Laptop and tablet navigation: the logo, the tabs, and links to About and GitHub. */
export function Sidebar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const theme = useTheme();
  const { account, ready } = useAccount();

  return (
    <SafeAreaView edges={['top', 'bottom', 'left']} style={[styles.bar, { backgroundColor: theme.surface, borderRightColor: theme.border }]}>
      <Pressable
        onPress={() => router.navigate('/')}
        accessibilityRole="link"
        accessibilityLabel={t('tab.home')}
        style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1, alignSelf: 'flex-start' })}>
        <Wordmark size={22} style={{ marginBottom: space.lg, paddingHorizontal: space.sm }} />
      </Pressable>
      <View style={{ paddingHorizontal: space.sm, marginBottom: space.lg }}>
        <DisplayControls />
      </View>
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const title = descriptors[route.key].options.title ?? route.name;
        const [on, off] = ICONS[route.name] ?? ['ellipse', 'ellipse-outline'];
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            onPress={() => {
              const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!focused && !event.defaultPrevented) navigateToTab(route.key);
            }}
            style={({ pressed }) => [
              styles.item,
              { backgroundColor: focused ? theme.primarySoft : pressed ? theme.surfaceAlt : 'transparent' },
            ]}>
            <Ionicons name={focused ? on : off} size={20} color={focused ? theme.primary : theme.textMuted} />
            <Text style={[styles.label, { color: focused ? theme.primary : theme.text }]}>{title}</Text>
          </Pressable>
        );
      })}

      <View style={{ flex: 1 }} />

      <Pressable onPress={() => router.push('/features')} style={styles.item} accessibilityRole="link">
        <Ionicons name="sparkles-outline" size={20} color={theme.textMuted} />
        <Text style={[styles.label, { color: theme.text }]}>{t('features.nav')}</Text>
      </Pressable>
      <Pressable onPress={() => router.push('/about')} style={styles.item} accessibilityRole="link">
        <Ionicons name="information-circle-outline" size={20} color={theme.textMuted} />
        <Text style={[styles.label, { color: theme.text }]}>{t('tab.about')}</Text>
      </Pressable>
      <Pressable onPress={() => router.push('/support')} style={styles.item} accessibilityRole="link">
        <Ionicons name="cafe-outline" size={20} color={theme.accent} />
        <Text style={[styles.label, { color: theme.accent }]}>{t('support.nav')}</Text>
      </Pressable>
      <Pressable onPress={() => Linking.openURL(`${REPO_URL}/blob/main/CONTRIBUTING.md`)} style={styles.item} accessibilityRole="link">
        <Ionicons name="logo-github" size={20} color={theme.textMuted} />
        <Text style={[styles.label, { color: theme.text }]}>{t('sidebar.contribute')}</Text>
      </Pressable>
      <Pressable onPress={() => Linking.openURL(LINKEDIN_URL)} style={styles.item} accessibilityRole="link">
        <Ionicons name="logo-linkedin" size={20} color={theme.textMuted} />
        <Text style={[styles.label, { color: theme.text }]}>LinkedIn</Text>
      </Pressable>

      <Pressable
        onPress={() => {
          const settings = state.routes.find((r) => r.name === 'settings');
          if (account && settings) navigateToTab(settings.key);
          else router.push('/sign-in');
        }}
        style={[styles.account, { borderColor: theme.border }]}
        accessibilityRole="button">
        {account ? (
          <>
            <Avatar name={account.name} picture={account.picture} size={34} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: theme.text, fontWeight: '700' }} numberOfLines={1}>
                {account.name}
              </Text>
              <Text style={{ color: theme.textMuted, fontSize: 12 }} numberOfLines={1}>
                {account.email}
              </Text>
            </View>
          </>
        ) : !ready ? null : (
          <>
            <Ionicons name="person-circle-outline" size={30} color={theme.primary} />
            <Text style={{ color: theme.primary, fontFamily: fonts.semibold }}>{t('account.signIn')}</Text>
          </>
        )}
      </Pressable>
      <View style={{ paddingTop: space.sm }}>
        <LegalLinks center={false} acks={false} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  bar: { width: 250, borderRightWidth: 1, paddingHorizontal: space.md, paddingVertical: space.xl },
  item: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: 11, paddingHorizontal: space.md, borderRadius: radius.md, marginBottom: 2 },
  label: { fontSize: 15, fontFamily: fonts.semibold },
  account: { flexDirection: 'row', alignItems: 'center', gap: space.sm, padding: space.sm, borderTopWidth: 1, marginTop: space.md, paddingTop: space.md },
});
