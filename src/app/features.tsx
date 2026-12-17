import Ionicons from '@expo/vector-icons/Ionicons';
import { Linking, StyleSheet, View, useWindowDimensions } from 'react-native';

import { LegalLinks } from '@/components/legal-links';
import { Button, Screen, Section, T, type IconName } from '@/components/ui';
import { REPO_URL } from '@/config';
import { t, type StringKey } from '@/i18n';
import { WIDE_WIDTH, fonts, radius, space, useTheme } from '@/theme';

/** What works today (same list as the About page). */
const AVAILABLE: { icon: IconName; key: StringKey }[] = [
  { icon: 'grid', key: 'about.feat1' },
  { icon: 'repeat', key: 'about.feat2' },
  { icon: 'phone-portrait', key: 'about.feat3' },
  { icon: 'mail', key: 'about.feat4' },
  { icon: 'people', key: 'about.feat5' },
  { icon: 'calendar', key: 'about.feat6' },
  { icon: 'logo-whatsapp', key: 'about.feat7' },
  { icon: 'cloud-upload', key: 'about.feat8' },
];

type Tag = 'features.soon' | 'features.premium' | 'features.planned';

/** The roadmap, in rough order. Nothing here is built yet. */
const UPCOMING: { icon: IconName; title: StringKey; body: StringKey; tag: Tag }[] = [
  { icon: 'logo-android', title: 'features.f.apps', body: 'features.f.apps.body', tag: 'features.soon' },
  { icon: 'desktop-outline', title: 'features.f.desktop', body: 'features.f.desktop.body', tag: 'features.soon' },
  { icon: 'people-circle-outline', title: 'features.f.family', body: 'features.f.family.body', tag: 'features.soon' },
  { icon: 'language-outline', title: 'features.f.languages', body: 'features.f.languages.body', tag: 'features.soon' },
  { icon: 'scan-outline', title: 'features.f.scan', body: 'features.f.scan.body', tag: 'features.planned' },
  { icon: 'calendar-number-outline', title: 'features.f.calendar', body: 'features.f.calendar.body', tag: 'features.planned' },
  { icon: 'gift-outline', title: 'features.f.occasions', body: 'features.f.occasions.body', tag: 'features.planned' },
  { icon: 'pie-chart-outline', title: 'features.f.spend', body: 'features.f.spend.body', tag: 'features.planned' },
  { icon: 'apps-outline', title: 'features.f.widgets', body: 'features.f.widgets.body', tag: 'features.planned' },
  { icon: 'paper-plane-outline', title: 'features.f.telegram', body: 'features.f.telegram.body', tag: 'features.planned' },
  { icon: 'document-lock-outline', title: 'features.f.digilocker', body: 'features.f.digilocker.body', tag: 'features.planned' },
  { icon: 'logo-whatsapp', title: 'features.f.whatsapp', body: 'features.f.whatsapp.body', tag: 'features.premium' },
];

export default function FeaturesScreen() {
  const theme = useTheme();
  const width = useWindowDimensions().width;
  const half = width >= 700 ? '49%' : '100%';
  const third = width >= 1100 ? '32.5%' : half;

  return (
    <Screen edges={[]} maxWidth={WIDE_WIDTH}>
      <View style={[styles.hero, { backgroundColor: theme.hero, borderColor: theme.border }]}>
        <T style={{ fontFamily: fonts.display, fontSize: 28, color: theme.text }}>{t('features.title')}</T>
        <T style={{ fontSize: 16, lineHeight: 24, color: theme.text }}>{t('features.intro')}</T>
      </View>

      <Section title={t('features.nowTitle')}>
        <View style={styles.wrap}>
          {AVAILABLE.map((f) => (
            <View key={f.key} style={[styles.now, { width: half, backgroundColor: theme.surface, borderColor: theme.border }]}>
              <View style={[styles.icon, { backgroundColor: theme.primarySoft }]}>
                <Ionicons name={f.icon} size={18} color={theme.primary} />
              </View>
              <T style={{ flex: 1, fontSize: 15 }}>{t(f.key)}</T>
              <Ionicons name="checkmark-circle" size={18} color={theme.primary} />
            </View>
          ))}
        </View>
      </Section>

      <Section title={t('features.soonTitle')}>
        <View style={styles.wrap}>
          {UPCOMING.map((f) => {
            const premium = f.tag === 'features.premium';
            const tint = premium ? theme.accent : f.tag === 'features.soon' ? theme.primary : theme.textMuted;
            return (
              <View key={f.title} style={[styles.soon, { width: third, backgroundColor: theme.surface, borderColor: theme.border }]}>
                <View style={styles.head}>
                  <View style={[styles.icon, { backgroundColor: premium ? theme.accentSoft : theme.primarySoft }]}>
                    <Ionicons name={f.icon} size={18} color={premium ? theme.accent : theme.primary} />
                  </View>
                  <View style={[styles.tag, { borderColor: tint }]}>
                    <T style={{ fontSize: 11, color: tint, fontFamily: fonts.semibold }}>{t(f.tag)}</T>
                  </View>
                </View>
                <T style={{ fontFamily: fonts.semibold, fontSize: 15 }}>{t(f.title)}</T>
                <T variant="small" style={{ lineHeight: 19 }}>
                  {t(f.body)}
                </T>
              </View>
            );
          })}
        </View>
      </Section>

      <View style={[styles.row, { marginTop: space.lg }]}>
        <Button label={t('features.help')} icon="git-pull-request" onPress={() => Linking.openURL(`${REPO_URL}/blob/main/CONTRIBUTING.md`)} />
        <Button label={t('features.suggest')} icon="bulb-outline" variant="secondary" onPress={() => Linking.openURL(`${REPO_URL}/issues/new`)} />
      </View>

      <View style={{ alignItems: 'center', marginTop: space.xxl }}>
        <LegalLinks />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { marginTop: space.lg, padding: space.xl, borderRadius: radius.lg, borderWidth: 1, gap: space.md },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.sm },
  now: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, borderRadius: radius.md, borderWidth: 1 },
  soon: { gap: space.sm, padding: space.lg, borderRadius: radius.md, borderWidth: 1 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  icon: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  tag: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
});
