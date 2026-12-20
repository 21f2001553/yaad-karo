import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Avatar, GoogleButton, Wordmark } from '@/components/brand';
import { DisplayControls } from '@/components/display-controls';
import { EmailCodeVerifier } from '@/components/email-code';
import { LegalLinks } from '@/components/legal-links';
import { Button, Screen, T, notify, type IconName } from '@/components/ui';
import { t } from '@/i18n';
import { appleSignInAvailable, appleSignInSupported, signInWithApple } from '@/lib/apple-auth';
import { emailCodeAvailable } from '@/lib/email-code';
import { driveBackupAvailable } from '@/lib/drive-backup';
import { googleSignInAvailable } from '@/lib/google-auth';
import { firstName, useAccount } from '@/state/account-context';
import { linkDrive } from '@/state/drive-autosync';
import { useFamily } from '@/state/family-context';
import { useReminders } from '@/state/reminders-context';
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
  const { account, signIn, signInWithEmail, skip } = useAccount();
  const family = useFamily();
  const { reminders, replaceAll } = useReminders();
  const [busy, setBusy] = useState(false);
  const [withEmail, setWithEmail] = useState(false);
  const [name, setName] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [needConsent, setNeedConsent] = useState(false);
  const [apple, setApple] = useState(false);

  useEffect(() => {
    if (appleSignInSupported) appleSignInAvailable().then(setApple);
  }, []);

  /** Sign-in needs the person to tick the Terms and Privacy box first. */
  const ifAgreed = (fn: () => void) => () => {
    if (!agreed) {
      setNeedConsent(true);
      return;
    }
    fn();
  };

  const welcome = (who: string, familyCount = family.members.length, restored = 0) => {
    if (familyCount === 0) family.add(who, 'self');
    notify(t('signin.welcome', { name: who }) + (restored > 0 ? ' ' + t('drive.linked', { n: restored }) : ''));
    close();
  };

  const withApple = async () => {
    try {
      const who = await signInWithApple();
      if (!who) return;
      const a = signInWithEmail(who.name, who.email, 'apple');
      welcome(firstName(a) ?? a.name);
    } catch (e) {
      notify(e instanceof Error ? e.message : String(e));
    }
  };

  const google = async () => {
    setBusy(true);
    try {
      const a = await signIn();
      // Join this browser with the person's Drive backup and keep it in sync from now on.
      let familyCount = family.members.length;
      let restored = 0;
      if (driveBackupAvailable) {
        try {
          const lists = { reminders, replaceReminders: replaceAll, family: family.members, replaceFamily: family.replaceAll };
          const linked = await linkDrive(lists, a.email, true);
          familyCount = linked.family;
          restored = linked.added;
        } catch {
          // Drive was not allowed or could not be reached; sign-in still works and Settings offers it again.
        }
      }
      // The signed-in person becomes "Me" in the family list if it is empty.
      welcome(firstName(a) ?? a.name, familyCount, restored);
    } catch (e) {
      notify(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const note = !googleSignInAvailable && !emailCodeAvailable && !apple ? (Platform.OS === 'web' ? t('signin.unavailable') : t('signin.native')) : null;

  return (
    <Screen edges={['top', 'bottom']}>
      <View style={styles.top}>
        <DisplayControls />
        <Pressable onPress={close} accessibilityRole="button" accessibilityLabel={t('common.cancel')} hitSlop={12}>
          <Ionicons name="close" size={26} color={theme.textMuted} />
        </Pressable>
      </View>
      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Pressable onPress={() => router.navigate('/')} accessibilityRole="link" accessibilityLabel={t('tab.home')} style={{ alignSelf: 'flex-start' }}>
          <Wordmark size={30} />
        </Pressable>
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
        ) : (
          <View style={{ gap: space.md }}>
            <Consent
              agreed={agreed}
              onToggle={() => {
                setAgreed(!agreed);
                setNeedConsent(false);
              }}
            />
            {needConsent && !agreed ? (
              <T variant="small" style={{ color: theme.danger }} accessibilityLiveRegion="polite">
                {t('legal.consentNeeded')}
              </T>
            ) : null}
            {!googleSignInAvailable ? null : busy ? (
              <ActivityIndicator color={theme.primary} style={{ paddingVertical: 14 }} />
            ) : (
              <View style={{ opacity: agreed ? 1 : 0.55 }}>
                <GoogleButton onPress={ifAgreed(google)} />
              </View>
            )}
            {apple ? (
              <View style={{ opacity: agreed ? 1 : 0.55 }}>
                <Button label={t('signin.apple')} icon="logo-apple" onPress={ifAgreed(withApple)} />
              </View>
            ) : null}
            {emailCodeAvailable ? (
              withEmail && agreed ? (
                <View style={[styles.emailBox, { borderColor: theme.border }]}>
                  <T variant="label">{t('signin.emailTitle')}</T>
                  <TextInput
                    value={name}
                    onChangeText={setName}
                    placeholder={t('signin.namePlaceholder')}
                    placeholderTextColor={theme.textMuted}
                    autoComplete="name"
                    style={[styles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.background }]}
                  />
                  <EmailCodeVerifier
                    sendLabel={t('signin.emailSend')}
                    onVerified={(email) => {
                      const a = signInWithEmail(name, email);
                      welcome(firstName(a) ?? a.name);
                    }}
                  />
                </View>
              ) : (
                <Button label={t('signin.email')} icon="mail-outline" variant="ghost" onPress={ifAgreed(() => setWithEmail(true))} />
              )
            ) : null}
          </View>
        )}

        <Button
          label={account ? t('common.ok') : t('signin.skip')}
          variant={account || note ? 'primary' : 'secondary'}
          onPress={() => {
            skip();
            close();
          }}
        />

        <View style={{ gap: 4 }}>
          <T variant="small" style={{ textAlign: 'center' }}>
            {t('legal.agree')}
          </T>
          <LegalLinks acks={false} />
        </View>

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

/** "[ ] I have read and agree to the Terms of Use and the Privacy Policy", with both as links. */
function Consent({ agreed, onToggle }: { agreed: boolean; onToggle: () => void }) {
  const theme = useTheme();
  const link = { color: theme.primary, textDecorationLine: 'underline' as const, fontWeight: '600' as const };
  const parts = t('legal.consent').split(/(\{terms\}|\{privacy\})/);
  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: agreed }}
      aria-checked={agreed}
      style={[styles.consent, { borderColor: agreed ? theme.primary : theme.border, backgroundColor: agreed ? theme.primarySoft : theme.background }]}>
      <View style={[styles.box, { borderColor: agreed ? theme.primary : theme.textMuted, backgroundColor: agreed ? theme.primary : 'transparent' }]}>
        {agreed ? <Ionicons name="checkmark" size={15} color={theme.primaryText} /> : null}
      </View>
      <T variant="small" style={{ flex: 1, color: theme.text, lineHeight: 20 }}>
        {parts.map((p, i) =>
          p === '{terms}' ? (
            <T key={i} variant="small" style={link} onPress={() => router.push('/terms')}>
              {t('legal.terms')}
            </T>
          ) : p === '{privacy}' ? (
            <T key={i} variant="small" style={link} onPress={() => router.push('/privacy')}>
              {t('legal.privacy')}
            </T>
          ) : (
            p
          ),
        )}
      </T>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  consent: { flexDirection: 'row', alignItems: 'center', gap: space.md, borderWidth: 1, borderRadius: radius.md, padding: space.md },
  box: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: space.md },
  card: { maxWidth: 460, width: '100%', alignSelf: 'center', borderWidth: 1, borderRadius: radius.lg, padding: space.xl, gap: space.lg, marginTop: space.md },
  signedIn: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, borderRadius: radius.md },
  emailBox: { borderWidth: 1, borderRadius: radius.md, padding: space.md, gap: space.sm },
  input: { borderWidth: 1, borderRadius: radius.md, paddingHorizontal: space.lg, paddingVertical: 12, fontSize: 16 },
  promise: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  promiseIcon: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
});
