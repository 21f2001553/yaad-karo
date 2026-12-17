import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Linking, Platform, Pressable, StyleSheet, TextInput, View, useWindowDimensions } from 'react-native';

import { LegalLinks } from '@/components/legal-links';
import { QrCode } from '@/components/qr-code';
import { Button, Card, Screen, Section, T, notify, type IconName } from '@/components/ui';
import { APP_URL, REPO_URL } from '@/config';
import { t, type StringKey } from '@/i18n';
import { LINKEDIN_URL, SUPPORT_OPTIONS, UPI_ID, parseAmount, upiLink, type SupportOption } from '@/lib/support';
import { WIDE_WIDTH, fonts, radius, space, useTheme } from '@/theme';

const ICONS: Record<SupportOption['id'], IconName> = { chai: 'cafe', meal: 'restaurant', custom: 'heart' };
const LABELS: Record<SupportOption['id'], StringKey> = { chai: 'support.chai', meal: 'support.meal', custom: 'support.custom' };

async function copy(text: string) {
  try {
    await globalThis.navigator?.clipboard?.writeText(text);
    notify(t('support.copied'));
  } catch {
    notify(t('support.upiId', { id: text }));
  }
}

export default function SupportScreen() {
  const theme = useTheme();
  const wide = useWindowDimensions().width >= 760;
  const [choice, setChoice] = useState<SupportOption['id']>('chai');
  const [custom, setCustom] = useState('');
  const option = SUPPORT_OPTIONS.find((o) => o.id === choice)!;
  const amount = choice === 'custom' ? parseAmount(custom) : (option.amount ?? null);
  const link = upiLink();
  const phone = Platform.OS !== 'web' || /Android|iPhone|iPad/i.test(globalThis.navigator?.userAgent ?? '');
  const badCustom = choice === 'custom' && custom.trim() !== '' && amount === null;

  const pay = () => {
    if (choice === 'custom' && amount === null) {
      notify(t('support.badAmount'));
      return;
    }
    Linking.openURL(link).catch(() => notify(t('support.scan')));
  };

  const others: { icon: IconName; key: StringKey; url: string }[] = [
    { icon: 'star', key: 'support.star', url: REPO_URL },
    { icon: 'git-pull-request', key: 'support.contribute', url: `${REPO_URL}/blob/main/CONTRIBUTING.md` },
    { icon: 'logo-whatsapp', key: 'support.share', url: `https://wa.me/?text=${encodeURIComponent(t('support.shareText', { url: APP_URL }))}` },
    { icon: 'logo-linkedin', key: 'support.linkedin', url: LINKEDIN_URL },
  ];

  return (
    <Screen edges={[]} maxWidth={WIDE_WIDTH}>
      <View style={[styles.hero, { backgroundColor: theme.hero, borderColor: theme.border }]}>
        <View style={[styles.cup, { backgroundColor: theme.accent }]}>
          <Ionicons name="cafe" size={30} color="#fff" />
        </View>
        <T variant="title">{t('support.title')}</T>
        <T style={{ fontSize: 16, lineHeight: 24, color: theme.textMuted }}>{t('support.tagline')}</T>
      </View>

      <View style={[styles.options, { flexDirection: wide ? 'row' : 'column' }]}>
        {SUPPORT_OPTIONS.map((o) => {
          const selected = o.id === choice;
          return (
            <Pressable
              key={o.id}
              onPress={() => setChoice(o.id)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              style={[
                styles.option,
                wide && { flex: 1 },
                { backgroundColor: theme.surface, borderColor: selected ? theme.accent : theme.border, borderWidth: selected ? 2 : 1 },
              ]}>
              <Ionicons name={ICONS[o.id]} size={26} color={selected ? theme.accent : theme.textMuted} />
              <View style={{ flex: 1 }}>
                <T style={{ fontFamily: fonts.semibold }}>{t(LABELS[o.id])}</T>
                {o.amount ? <T style={{ fontFamily: fonts.bold, fontSize: 22, color: theme.accent }}>₹{o.amount}</T> : null}
                {o.id === 'custom' && selected ? (
                  <TextInput
                    value={custom}
                    onChangeText={setCustom}
                    placeholder={t('support.customPlaceholder')}
                    placeholderTextColor={theme.textMuted}
                    keyboardType="number-pad"
                    autoFocus
                    style={[styles.input, { borderColor: badCustom ? theme.danger : theme.border, color: theme.text, backgroundColor: theme.background }]}
                  />
                ) : null}
              </View>
              {selected ? <Ionicons name="checkmark-circle" size={22} color={theme.accent} /> : null}
            </Pressable>
          );
        })}
      </View>

      <Card style={{ gap: space.md, marginTop: space.lg, alignItems: wide ? 'center' : 'stretch' }}>
        <T style={{ textAlign: 'center', fontFamily: fonts.semibold }}>
          {amount ? t('support.how', { amount: amount.toLocaleString('en-IN') }) : t('support.howAny')}
        </T>
        {Platform.OS === 'web' ? (
          <View style={{ alignItems: 'center', gap: space.sm }}>
            <QrCode value={link} size={200} />
            <T variant="small" style={{ textAlign: 'center' }}>
              {t('support.scan')}
            </T>
            <View style={[styles.qrNote, { backgroundColor: theme.accent + '18', borderColor: theme.accent + '55' }]}>
              <Ionicons name="information-circle" size={18} color={theme.accent} />
              <T variant="small" style={{ flex: 1, color: theme.text }}>
                {t('support.qrError', { id: UPI_ID })}
              </T>
            </View>
          </View>
        ) : null}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm, flexWrap: 'wrap' }}>
          <T style={{ fontFamily: fonts.semibold }}>{t('support.upiId', { id: UPI_ID })}</T>
        </View>
        <View style={{ gap: space.sm, alignSelf: wide ? 'center' : 'stretch' }}>
          {Platform.OS === 'web' ? (
            <Button label={t('support.copy')} icon="copy-outline" onPress={() => copy(UPI_ID)} style={{ backgroundColor: theme.accent }} />
          ) : null}
          {phone ? <Button label={t('support.openApp')} icon="wallet" variant="secondary" onPress={pay} /> : null}
        </View>
        {phone ? (
          <T variant="small" style={{ textAlign: 'center' }}>
            {t('support.phoneTip')}
          </T>
        ) : null}
        <T variant="small" style={{ textAlign: 'center' }}>
          {t('support.note')}
        </T>
        <LegalLinks acks={false} />
      </Card>

      <Section title={t('support.otherTitle')}>
        <View style={{ gap: space.sm }}>
          {others.map((o) => (
            <Pressable
              key={o.key}
              onPress={() => Linking.openURL(o.url)}
              accessibilityRole="link"
              style={({ pressed }) => [styles.other, { backgroundColor: theme.surface, borderColor: theme.border, opacity: pressed ? 0.8 : 1 }]}>
              <View style={[styles.otherIcon, { backgroundColor: theme.primarySoft }]}>
                <Ionicons name={o.icon} size={18} color={theme.primary} />
              </View>
              <T style={{ flex: 1 }}>{t(o.key)}</T>
              <Ionicons name="open-outline" size={16} color={theme.textMuted} />
            </Pressable>
          ))}
        </View>
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  qrNote: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start', padding: space.md, borderRadius: radius.md, borderWidth: 1, maxWidth: 520 },
  hero: { marginTop: space.lg, padding: space.xl, borderRadius: radius.lg, borderWidth: 1, gap: space.md },
  cup: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  options: { gap: space.sm, marginTop: space.lg },
  option: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.lg, borderRadius: radius.lg },
  input: { borderWidth: 1, borderRadius: radius.md, paddingHorizontal: space.md, paddingVertical: 10, fontSize: 16, marginTop: space.sm },
  other: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, borderRadius: radius.md, borderWidth: 1 },
  otherIcon: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
});
