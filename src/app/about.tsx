import Ionicons from '@expo/vector-icons/Ionicons';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Linking, StyleSheet, View, useWindowDimensions } from 'react-native';

import { Wordmark } from '@/components/brand';
import { LegalLinks } from '@/components/legal-links';
import { Button, Card, Screen, Section, T, type IconName } from '@/components/ui';
import { REPO_URL } from '@/config';
import { LINKEDIN_URL } from '@/lib/support';
import { t, type StringKey } from '@/i18n';
import { WIDE_WIDTH, fonts, radius, space, useTheme } from '@/theme';

const STEPS: { icon: IconName; title: StringKey; body: StringKey }[] = [
  { icon: 'add-circle', title: 'welcome.step1.title', body: 'welcome.step1.body' },
  { icon: 'notifications', title: 'welcome.step2.title', body: 'welcome.step2.body' },
  { icon: 'checkmark-done-circle', title: 'welcome.step3.title', body: 'welcome.step3.body' },
];

const FEATURES: { icon: IconName; key: StringKey }[] = [
  { icon: 'grid', key: 'about.feat1' },
  { icon: 'repeat', key: 'about.feat2' },
  { icon: 'phone-portrait', key: 'about.feat3' },
  { icon: 'mail', key: 'about.feat4' },
  { icon: 'people', key: 'about.feat5' },
  { icon: 'calendar', key: 'about.feat6' },
  { icon: 'logo-whatsapp', key: 'about.feat7' },
  { icon: 'cloud-upload', key: 'about.feat8' },
  { icon: 'people-circle', key: 'about.feat9' },
  { icon: 'calendar-number', key: 'about.feat10' },
  { icon: 'language', key: 'about.feat11' },
  { icon: 'pie-chart', key: 'about.feat12' },
];

const PRIVACY: { icon: IconName; key: StringKey }[] = [
  { icon: 'phone-portrait-outline', key: 'about.privacy1' },
  { icon: 'mail-outline', key: 'about.privacy2' },
  { icon: 'cloud-done-outline', key: 'about.privacy3' },
  { icon: 'lock-closed-outline', key: 'about.privacy5' },
  { icon: 'logo-google', key: 'about.privacy4' },
];

const ROADMAP: StringKey[] = ['about.road1', 'about.road7', 'about.road4', 'about.road3'];

export default function AboutScreen() {
  const theme = useTheme();
  const wide = useWindowDimensions().width >= 700;
  const half = wide ? '49%' : '100%';

  return (
    <Screen edges={[]} maxWidth={WIDE_WIDTH}>
      <View style={[styles.hero, { backgroundColor: theme.hero, borderColor: theme.border }]}>
        <Wordmark size={wide ? 34 : 28} />
        <T style={{ fontSize: 17, lineHeight: 25, color: theme.text }}>{t('about.tagline')}</T>
        <View style={styles.row}>
          <Button label={t('about.github')} icon="logo-github" onPress={() => Linking.openURL(REPO_URL)} />
          <Button label={t('about.contribute')} icon="language" variant="secondary" onPress={() => Linking.openURL(`${REPO_URL}/blob/main/CONTRIBUTING.md#translations`)} />
        </View>
      </View>

      <Section title={t('about.storyTitle')}>
        <Card style={{ gap: space.md }}>
          <T style={{ lineHeight: 24 }}>{t('about.story1')}</T>
          <T style={{ lineHeight: 24 }}>{t('about.story2')}</T>
        </Card>
      </Section>

      <Section title={t('about.howTitle')}>
        <View style={styles.wrap}>
          {STEPS.map((s, i) => (
            <Card key={s.title} style={{ width: wide ? '32%' : '100%', gap: space.sm }}>
              <View style={styles.row}>
                <View style={[styles.num, { backgroundColor: theme.accent }]}>
                  <T style={{ color: '#fff', fontFamily: fonts.bold }}>{i + 1}</T>
                </View>
                <Ionicons name={s.icon} size={22} color={theme.primary} />
              </View>
              <T style={{ fontFamily: fonts.semibold }}>{t(s.title)}</T>
              <T variant="small" style={{ lineHeight: 19 }}>
                {t(s.body)}
              </T>
            </Card>
          ))}
        </View>
      </Section>

      <Section title={t('about.featuresTitle')}>
        <View style={styles.wrap}>
          {FEATURES.map((f) => (
            <View key={f.key} style={[styles.feature, { width: half, backgroundColor: theme.surface, borderColor: theme.border }]}>
              <View style={[styles.icon, { backgroundColor: theme.primarySoft }]}>
                <Ionicons name={f.icon} size={18} color={theme.primary} />
              </View>
              <T style={{ flex: 1, fontSize: 15 }}>{t(f.key)}</T>
            </View>
          ))}
        </View>
      </Section>

      <Section title={t('about.privacyTitle')}>
        <Card style={{ gap: space.lg }}>
          {PRIVACY.map((p) => (
            <View key={p.key} style={styles.privacyRow}>
              <View style={[styles.icon, { backgroundColor: theme.accentSoft }]}>
                <Ionicons name={p.icon} size={18} color={theme.accent} />
              </View>
              <T style={{ flex: 1, lineHeight: 22, fontSize: 15 }}>{t(p.key)}</T>
            </View>
          ))}
        </Card>
      </Section>

      <Section title={t('about.openTitle')}>
        <Card style={{ gap: space.md }}>
          <T style={{ lineHeight: 23 }}>{t('about.openBody')}</T>
          <T variant="small" style={{ lineHeight: 20 }}>
            {t('about.tech')}
          </T>
        </Card>
      </Section>

      <Section title={t('about.contributeTitle')}>
        <Card style={{ gap: space.md }}>
          <T style={{ lineHeight: 23 }}>{t('about.contributeBody')}</T>
          <Button
            label={t('about.contributeCta')}
            icon="git-pull-request"
            variant="secondary"
            onPress={() => Linking.openURL(`${REPO_URL}/blob/main/CONTRIBUTING.md`)}
          />
        </Card>
      </Section>

      <Section title={t('about.supportTitle')}>
        <Card style={{ gap: space.md }}>
          <T style={{ lineHeight: 23 }}>{t('about.supportBody')}</T>
          <View style={styles.row}>
            <Button label={t('support.nav')} icon="cafe" onPress={() => router.push('/support')} style={{ backgroundColor: theme.accent }} />
            <Button label="LinkedIn" icon="logo-linkedin" variant="secondary" onPress={() => Linking.openURL(LINKEDIN_URL)} />
          </View>
        </Card>
      </Section>

      <Section title={t('about.roadmapTitle')}>
        <Card style={{ gap: space.md }}>
          {ROADMAP.map((r) => (
            <View key={r} style={styles.privacyRow}>
              <Ionicons name="rocket-outline" size={18} color={theme.accent} />
              <T style={{ flex: 1 }}>{t(r)}</T>
            </View>
          ))}
          <View style={styles.row}>
            <Button label={t('about.allFeatures')} icon="sparkles" onPress={() => router.push('/features')} />
            <Button label={t('premium.open')} icon="logo-whatsapp" variant="secondary" onPress={() => router.push('/premium')} />
          </View>
        </Card>
      </Section>

      <View style={{ alignItems: 'center', gap: 4, marginTop: space.xxl }}>
        <T variant="muted">{t('about.made')}</T>
        <T variant="small">{t('about.version', { v: Constants.expoConfig?.version ?? '1.0.0' })} · MIT</T>
        <LegalLinks />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { marginTop: space.lg, padding: space.xl, borderRadius: radius.lg, borderWidth: 1, gap: space.lg },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.sm },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, justifyContent: 'space-between' },
  num: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  feature: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, borderRadius: radius.md, borderWidth: 1 },
  icon: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  privacyRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
});
