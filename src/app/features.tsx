import Ionicons from '@expo/vector-icons/Ionicons';
import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, StyleSheet, View, useWindowDimensions, type DimensionValue } from 'react-native';

import { LegalLinks } from '@/components/legal-links';
import { Button, Screen, T, type IconName } from '@/components/ui';
import { REPO_URL } from '@/config';
import { t, type StringKey } from '@/i18n';
import { WIDE_WIDTH, fonts, radius, space, useTheme } from '@/theme';

type Feature = { icon: IconName; color: string; title: StringKey; body: StringKey; href?: Href };

/** Everything that works today. */
const AVAILABLE: Feature[] = [
  { icon: 'grid', color: '#4F46E5', title: 'features.a.categories', body: 'features.a.categories.body', href: '/reminder/new' },
  { icon: 'notifications', color: '#F97316', title: 'features.a.alerts', body: 'features.a.alerts.body' },
  { icon: 'people', color: '#DB2777', title: 'features.a.family', body: 'features.a.family.body', href: '/family' },
  { icon: 'calendar', color: '#059669', title: 'features.a.calendar', body: 'features.a.calendar.body', href: '/calendar' },
  { icon: 'language', color: '#7C3AED', title: 'features.a.languages', body: 'features.a.languages.body', href: '/settings' },
  { icon: 'mail', color: '#0EA5E9', title: 'features.a.email', body: 'features.a.email.body', href: '/settings' },
  { icon: 'pie-chart', color: '#CA8A04', title: 'features.a.spend', body: 'features.a.spend.body', href: '/calendar' },
  { icon: 'gift', color: '#E11D48', title: 'features.a.occasions', body: 'features.a.occasions.body', href: '/reminder/new' },
  { icon: 'repeat', color: '#0F766E', title: 'features.a.repeat', body: 'features.a.repeat.body' },
  { icon: 'cloud-upload', color: '#2563EB', title: 'features.a.drive', body: 'features.a.drive.body', href: '/settings' },
  { icon: 'logo-whatsapp', color: '#16A34A', title: 'features.a.whatsapp', body: 'features.a.whatsapp.body' },
  { icon: 'shield-checkmark', color: '#0F766E', title: 'features.a.private', body: 'features.a.private.body', href: '/privacy' },
];

/** What is being built next. */
const SOON: { icon: IconName; title: StringKey; body: StringKey }[] = [
  { icon: 'phone-portrait', title: 'features.f.apps', body: 'features.f.apps.body' },
  { icon: 'desktop', title: 'features.f.desktop', body: 'features.f.desktop.body' },
  { icon: 'scan', title: 'features.f.scan', body: 'features.f.scan.body' },
];

function FeatureCard({ f, width }: { f: Feature; width: DimensionValue }) {
  const theme = useTheme();
  const [hover, setHover] = useState(false);
  const lift = hover && !!f.href;
  return (
    <Pressable
      disabled={!f.href}
      onPress={() => f.href && router.push(f.href)}
      onHoverIn={() => setHover(true)}
      onHoverOut={() => setHover(false)}
      accessibilityRole={f.href ? 'link' : undefined}
      style={({ pressed }) => [
        styles.card,
        {
          width,
          backgroundColor: theme.surface,
          borderColor: lift ? f.color : theme.border,
          transform: [{ translateY: lift ? -2 : 0 }],
          opacity: pressed ? 0.85 : 1,
        },
      ]}>
      <View style={styles.cardTop}>
        <View style={[styles.tile, { backgroundColor: f.color + '1A' }]}>
          <Ionicons name={f.icon} size={22} color={f.color} />
        </View>
        <View style={[styles.live, { backgroundColor: theme.primarySoft }]}>
          <Ionicons name="checkmark" size={12} color={theme.primary} />
          <T style={{ fontSize: 11, color: theme.primary, fontFamily: fonts.semibold }}>{t('features.live')}</T>
        </View>
      </View>
      <T style={[styles.cardTitle, { color: theme.text }]}>{t(f.title)}</T>
      <T variant="small" style={{ lineHeight: 20 }}>
        {t(f.body)}
      </T>
      {f.href ? (
        <View style={styles.tryRow}>
          <T style={{ color: f.color, fontFamily: fonts.semibold, fontSize: 13 }}>{t('features.tryIt')}</T>
          <Ionicons name="arrow-forward" size={14} color={f.color} />
        </View>
      ) : null}
    </Pressable>
  );
}

export default function FeaturesScreen() {
  const theme = useTheme();
  const width = useWindowDimensions().width;
  const cols = width >= 1100 ? 3 : width >= 640 ? 2 : 1;
  const cell = cols === 3 ? '32.4%' : cols === 2 ? '49.2%' : '100%';
  const soonCell = width >= 900 ? '32.4%' : '100%';

  return (
    <Screen edges={[]} maxWidth={WIDE_WIDTH}>
      {/* Hero */}
      <View style={[styles.hero, { backgroundColor: theme.primary }]}>
        <Ionicons name="sparkles" size={180} color="#FFFFFF" style={styles.heroArt} />
        <View style={[styles.kicker, { backgroundColor: 'rgba(255,255,255,0.16)' }]}>
          <Ionicons name="sparkles" size={14} color="#fff" />
          <T style={styles.kickerText}>{t('features.nav')}</T>
        </View>
        <T style={[styles.heroTitle, { fontSize: width >= 700 ? 36 : 28 }]}>{t('features.title')}</T>
        <T style={styles.heroBody}>{t('features.intro')}</T>
        <View style={styles.stats}>
          {(
            [
              [String(AVAILABLE.length), 'features.statLive'],
              [String(SOON.length), 'features.statSoon'],
              ['₹0', 'features.statFree'],
            ] as const
          ).map(([n, label]) => (
            <View key={label} style={[styles.stat, { backgroundColor: 'rgba(255,255,255,0.12)', borderColor: 'rgba(255,255,255,0.22)' }]}>
              <T style={styles.statNum}>{n}</T>
              <T style={styles.statLabel}>{t(label)}</T>
            </View>
          ))}
        </View>
      </View>

      {/* Available now */}
      <View style={styles.sectionHead}>
        <View style={[styles.dot, { backgroundColor: theme.primary }]} />
        <View style={{ flex: 1 }}>
          <T style={[styles.sectionTitle, { color: theme.text }]}>{t('features.nowTitle')}</T>
          <T variant="small">{t('features.nowBody')}</T>
        </View>
      </View>
      <View style={styles.grid}>
        {AVAILABLE.map((f) => (
          <FeatureCard key={f.title} f={f} width={cell} />
        ))}
      </View>

      {/* Coming soon */}
      <View style={styles.sectionHead}>
        <View style={[styles.dot, { backgroundColor: theme.accent }]} />
        <View style={{ flex: 1 }}>
          <T style={[styles.sectionTitle, { color: theme.text }]}>{t('features.soonTitle')}</T>
          <T variant="small">{t('features.soonBody')}</T>
        </View>
      </View>
      <View style={styles.grid}>
        {SOON.map((f) => (
          <View key={f.title} style={[styles.soon, { width: soonCell, backgroundColor: theme.hero, borderColor: theme.accent + '55' }]}>
            <View style={[styles.soonIcon, { backgroundColor: theme.accent }]}>
              <Ionicons name={f.icon} size={26} color="#fff" />
            </View>
            <View style={[styles.pill, { borderColor: theme.accent }]}>
              <Ionicons name="time-outline" size={12} color={theme.accent} />
              <T style={{ fontSize: 11, color: theme.accent, fontFamily: fonts.semibold }}>{t('features.soon')}</T>
            </View>
            <T style={[styles.soonTitle, { color: theme.text }]}>{t(f.title)}</T>
            <T variant="small" style={{ lineHeight: 20 }}>
              {t(f.body)}
            </T>
          </View>
        ))}
      </View>

      {/* Premium */}
      <View style={[styles.premium, { backgroundColor: theme.accentSoft, borderColor: theme.accent + '44' }]}>
        <View style={[styles.soonIcon, { backgroundColor: '#16A34A' }]}>
          <Ionicons name="logo-whatsapp" size={26} color="#fff" />
        </View>
        <View style={{ flex: 1, minWidth: 220, gap: 4 }}>
          <View style={styles.row}>
            <T style={[styles.soonTitle, { color: theme.text }]}>{t('features.f.whatsapp')}</T>
            <View style={[styles.pill, { borderColor: theme.accent, backgroundColor: theme.surface }]}>
              <T style={{ fontSize: 11, color: theme.accent, fontFamily: fonts.semibold }}>{t('features.premium')}</T>
            </View>
          </View>
          <T variant="small" style={{ lineHeight: 20 }}>
            {t('features.premiumBody')}
          </T>
        </View>
        <Button label={t('premium.open')} icon="arrow-forward" onPress={() => router.push('/premium')} style={{ backgroundColor: theme.accent }} />
      </View>

      {/* Call to action */}
      <View style={[styles.cta, { backgroundColor: theme.primary }]}>
        <Ionicons name="logo-github" size={30} color="#fff" />
        <View style={{ flex: 1, minWidth: 220, gap: 4 }}>
          <T style={{ color: '#fff', fontFamily: fonts.bold, fontSize: 18 }}>{t('features.ctaTitle')}</T>
          <T style={{ color: 'rgba(255,255,255,0.88)', lineHeight: 21 }}>{t('features.ctaBody')}</T>
        </View>
        <View style={styles.row}>
          <Pressable onPress={() => Linking.openURL(`${REPO_URL}/blob/main/CONTRIBUTING.md`)} style={[styles.ctaBtn, { backgroundColor: '#fff' }]} accessibilityRole="link">
            <Ionicons name="git-pull-request" size={16} color={theme.primary} />
            <T style={{ color: theme.primary, fontFamily: fonts.semibold }}>{t('features.help')}</T>
          </Pressable>
          <Pressable onPress={() => Linking.openURL(`${REPO_URL}/issues/new`)} style={[styles.ctaBtn, { borderColor: 'rgba(255,255,255,0.6)', borderWidth: 1 }]} accessibilityRole="link">
            <Ionicons name="bulb-outline" size={16} color="#fff" />
            <T style={{ color: '#fff', fontFamily: fonts.semibold }}>{t('features.suggest')}</T>
          </Pressable>
        </View>
      </View>

      <View style={{ alignItems: 'center', marginTop: space.xl }}>
        <LegalLinks />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { marginTop: space.lg, padding: space.xl, paddingVertical: 36, borderRadius: radius.lg, gap: space.md, overflow: 'hidden' },
  heroArt: { position: 'absolute', right: -20, top: -24, opacity: 0.1 },
  kicker: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill },
  kickerText: { color: '#fff', fontSize: 12, fontFamily: fonts.semibold, letterSpacing: 0.4 },
  heroTitle: { color: '#fff', fontFamily: fonts.display, lineHeight: 44 },
  heroBody: { color: 'rgba(255,255,255,0.9)', fontSize: 16, lineHeight: 24, maxWidth: 640 },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginTop: space.sm },
  stat: { paddingHorizontal: space.md, paddingVertical: space.sm, borderRadius: radius.md, borderWidth: 1, flexGrow: 1, flexBasis: 90, maxWidth: 170 },
  statNum: { color: '#fff', fontFamily: fonts.display, fontSize: 24 },
  statLabel: { color: 'rgba(255,255,255,0.85)', fontSize: 13 },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginTop: space.xxl, marginBottom: space.md },
  dot: { width: 10, height: 34, borderRadius: 5 },
  sectionTitle: { fontFamily: fonts.bold, fontSize: 22 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  card: { padding: space.lg, borderRadius: radius.lg, borderWidth: 1, gap: space.sm },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 },
  tile: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  live: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.pill },
  cardTitle: { fontFamily: fonts.semibold, fontSize: 16 },
  tryRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  soon: { padding: space.xl, borderRadius: radius.lg, borderWidth: 1.5, borderStyle: 'dashed', gap: space.sm },
  soonIcon: { width: 54, height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center' },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: 8, paddingVertical: 2 },
  soonTitle: { fontFamily: fonts.bold, fontSize: 18 },
  premium: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.lg, padding: space.xl, borderRadius: radius.lg, borderWidth: 1, marginTop: space.xl },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.sm },
  cta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.lg, padding: space.xl, borderRadius: radius.lg, marginTop: space.xl },
  ctaBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: space.lg, paddingVertical: 10, borderRadius: radius.pill },
});
