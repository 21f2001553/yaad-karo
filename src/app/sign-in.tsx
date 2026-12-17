import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, View } from 'react-native';

import { Avatar, GoogleButton, Wordmark } from '@/components/brand';
import { Button, Screen, T, notify, type IconName } from '@/components/ui';
import { t } from '@/i18n';
import { googleSignInAvailable } from '@/lib/google-auth';
import { firstName, useAccount } from '@/state/account-context';
import { useFamily } from '@/state/family-context';
import { radius, space, useTheme } from '@/theme';

const PROMISES: { icon: IconName; key: 'signin.private1' | 'signin.private2' | 'signin.private3' }[] = [
  { icon: 'phone-portrait-outline', key: 'signin.private1' },
  { icon: 'shield-checkmark-outline', key: 'signin.private2' },
  { icon: 'cloud-done-outline', key: 'signin.private3' },
];

function close() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export default function SignInScreen() {
  const theme = useTheme();
  const { account, signIn, skip } = useAccount();
  const family = useFamily();
  const [busy, setBusy] = useState(false);

  const google = async () => {
    setBusy(true);
    try {
      const a = await signIn();
      // The signed-in person becomes "Me" in the family list if it is empty.
      if (family.members.length === 0) family.add(firstName(a) ?? 'Me', 'self');
      notify(t('signin.welcome', { name: firstName(a) ?? a.name }));
      close();
    } catch (e) {
      notify(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const note = !googleSignInAvailable ? (Platform.OS === 'web' ? t('signin.unavailable') : t('signin.native')) : null;

  return (
    <Screen edges={['top', 'bottom']}>
      <View style={styles.top}>
        <Pressable onPress={close} accessibilityRole="button" accessibilityLabel={t('common.cancel')} hitSlop={12}>
          <Ionicons name="close" size={26} color={theme.textMuted} />
        </Pressable>
      </View>
      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Wordmark size={30} />
        <View style={{ gap: space.sm }}>
          <T variant="title" style={{ fontSize: 26 }}>
            {t('signin.title')}
          </T>
          <T variant="muted" style={{ lineHeight: 22 }}>
            {t('signin.body')}
          </T>
        </View>

        {account ? (
          <View style={[styles.signedIn, { backgroundColor: theme.primarySoft }]}>
            <Avatar name={account.name} picture={account.picture} size={40} />
            <View style={{ flex: 1 }}>
              <T style={{ fontWeight: '700' }}>{account.name}</T>
              <T variant="small">{account.email}</T>
            </View>
          </View>
        ) : note ? (
          <T variant="small" style={{ color: theme.text }}>
            {note}
          </T>
        ) : busy ? (
          <ActivityIndicator color={theme.primary} style={{ paddingVertical: 14 }} />
        ) : (
          <GoogleButton onPress={google} />
        )}

        <Button
          label={account ? t('common.ok') : t('signin.skip')}
          variant={account || note ? 'primary' : 'secondary'}
          onPress={() => {
            skip();
            close();
          }}
        />

        <View style={{ gap: space.md, marginTop: space.sm }}>
          {PROMISES.map((p) => (
            <View key={p.key} style={styles.promise}>
              <View style={[styles.promiseIcon, { backgroundColor: theme.accentSoft }]}>
                <Ionicons name={p.icon} size={18} color={theme.accent} />
              </View>
              <T variant="small" style={{ flex: 1, color: theme.text, lineHeight: 19 }}>
                {t(p.key)}
              </T>
            </View>
          ))}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'flex-end', paddingTop: space.md },
  card: { maxWidth: 460, width: '100%', alignSelf: 'center', borderWidth: 1, borderRadius: radius.lg, padding: space.xl, gap: space.lg, marginTop: space.md },
  signedIn: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, borderRadius: radius.md },
  promise: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  promiseIcon: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
});
