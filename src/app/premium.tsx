import Ionicons from '@expo/vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, TextInput, View, useWindowDimensions } from 'react-native';

import { LegalLinks } from '@/components/legal-links';
import { Button, Card, Chip, Screen, T, type IconName } from '@/components/ui';
import { t, type StringKey } from '@/i18n';
import { emailCodeAvailable, joinPremiumWaitlist, type Rhythm } from '@/lib/email-code';
import { isEmail } from '@/lib/family';
import { useAccount } from '@/state/account-context';
import { WIDE_WIDTH, fonts, radius, space, useTheme } from '@/theme';

const JOINED_KEY = 'yaadkaro:premium-waitlist';
const RHYTHMS: Rhythm[] = ['alertDays', 'daily', 'every3days', 'weekly', 'monthly', 'quarterly'];
const PAID: { icon: IconName; key: StringKey }[] = [
  { icon: 'logo-whatsapp', key: 'premium.paid1' },
  { icon: 'people', key: 'premium.paid2' },
  { icon: 'checkmark-done', key: 'premium.paid3' },
  { icon: 'shield-checkmark', key: 'premium.paid4' },
];

/** The WhatsApp Premium waitlist: who wants it, and how often. */
export default function PremiumScreen() {
  const theme = useTheme();
  const wide = useWindowDimensions().width >= 760;
  const { account } = useAccount();
  const [email, setEmail] = useState<string | null>(null);
  const [phone, setPhone] = useState('');
  const [rhythm, setRhythm] = useState<Rhythm>('alertDays');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [joined, setJoined] = useState(false);
  const shownEmail = email ?? account?.email ?? '';

  useEffect(() => {
    AsyncStorage.getItem(JOINED_KEY).then((v) => setJoined(!!v));
  }, []);

  const join = async () => {
    setError(null);
    if (!isEmail(shownEmail)) {
      setError(t('code.badEmail'));
      return;
    }
    setBusy(true);
    try {
      await joinPremiumWaitlist(shownEmail, phone, rhythm);
      await AsyncStorage.setItem(JOINED_KEY, new Date().toISOString());
      setJoined(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const input = [styles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.background }];

  return (
    <Screen edges={[]} maxWidth={WIDE_WIDTH}>
      <View style={[styles.hero, { backgroundColor: theme.hero, borderColor: theme.border }]}>
        <View style={[styles.badge, { backgroundColor: theme.accent }]}>
          <Ionicons name="star" size={12} color="#fff" />
          <T style={{ color: '#fff', fontFamily: fonts.semibold, fontSize: 12 }}>{t('premium.badge')}</T>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
          <View style={[styles.wa, { backgroundColor: '#25D366' }]}>
            <Ionicons name="logo-whatsapp" size={30} color="#fff" />
          </View>
          <T variant="title" style={{ flex: 1 }}>
            {t('premium.title')}
          </T>
        </View>
        <T style={{ fontSize: 17, lineHeight: 25 }}>{t('premium.tagline')}</T>
        <T variant="muted" style={{ lineHeight: 22 }}>
          {t('premium.soon')}
        </T>
      </View>

      <View style={[styles.plans, { flexDirection: wide ? 'row' : 'column' }]}>
        <Card style={{ flex: wide ? 1 : undefined, gap: space.sm }}>
          <T style={{ fontFamily: fonts.bold, fontSize: 18 }}>{t('premium.free')}</T>
          <T variant="muted" style={{ lineHeight: 22 }}>
            {t('premium.freeList')}
          </T>
        </Card>
        <Card style={{ flex: wide ? 1 : undefined, gap: space.md, borderColor: theme.accent, borderWidth: 2 }}>
          <T style={{ fontFamily: fonts.bold, fontSize: 18, color: theme.accent }}>{t('premium.paid')}</T>
          {PAID.map((p) => (
            <View key={p.key} style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
              <Ionicons name={p.icon} size={18} color={theme.accent} />
              <T style={{ flex: 1 }}>{t(p.key)}</T>
            </View>
          ))}
        </Card>
      </View>

      <Card style={{ gap: space.md, marginTop: space.lg }}>
        {joined ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
            <Ionicons name="checkmark-circle" size={24} color={theme.urgency.later} />
            <T style={{ flex: 1 }}>{t('premium.joined')}</T>
          </View>
        ) : !emailCodeAvailable ? (
          <T variant="muted">{t('premium.unavailable')}</T>
        ) : (
          <>
            <T variant="label">{t('premium.rhythm')}</T>
            <View style={styles.chips}>
              {RHYTHMS.map((r) => (
                <Chip key={r} label={t(`premium.rhythm.${r}` as StringKey)} selected={rhythm === r} onPress={() => setRhythm(r)} />
              ))}
            </View>
            <T variant="label">{t('premium.email')}</T>
            <TextInput
              value={shownEmail}
              onChangeText={setEmail}
              placeholder={t('email.placeholder')}
              placeholderTextColor={theme.textMuted}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              style={input}
            />
            <T variant="label">{t('premium.phone')}</T>
            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder={t('premium.phonePlaceholder')}
              placeholderTextColor={theme.textMuted}
              keyboardType="phone-pad"
              autoComplete="tel"
              style={input}
            />
            {busy ? <ActivityIndicator color={theme.primary} /> : <Button label={t('premium.join')} icon="logo-whatsapp" onPress={join} />}
            <LegalLinks acks={false} />
            {error ? (
              <T variant="small" style={{ color: theme.danger }}>
                {error}
              </T>
            ) : null}
          </>
        )}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { marginTop: space.lg, padding: space.xl, borderRadius: radius.lg, borderWidth: 1, gap: space.md },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill },
  wa: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  plans: { gap: space.md, marginTop: space.lg },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  input: { borderWidth: 1, borderRadius: radius.md, paddingHorizontal: space.lg, paddingVertical: 12, fontSize: 16 },
});
