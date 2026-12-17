import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Linking, Platform, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';

import { REPO_URL } from '@/config';
import { t, type StringKey } from '@/i18n';
import { getCategory } from '@/lib/categories';
import { googleSignInAvailable } from '@/lib/google-auth';
import type { CategoryId } from '@/lib/types';
import { firstName, useAccount } from '@/state/account-context';
import { fonts, radius, space, useTheme } from '@/theme';
import { Avatar, GoogleButton, Wordmark } from './brand';
import { DisplayControls } from './display-controls';
import { LegalLinks } from './legal-links';
import { Button, CategoryIcon, T, type IconName } from './ui';

const FEATURES: { icon: IconName; title: StringKey; body: StringKey }[] = [
  { icon: 'flag', title: 'welcome.f1.title', body: 'welcome.f1.body' },
  { icon: 'notifications', title: 'welcome.f2.title', body: 'welcome.f2.body' },
  { icon: 'calendar', title: 'welcome.f3.title', body: 'welcome.f3.body' },
  { icon: 'people', title: 'welcome.f4.title', body: 'welcome.f4.body' },
  { icon: 'lock-closed', title: 'welcome.f5.title', body: 'welcome.f5.body' },
  { icon: 'logo-github', title: 'welcome.f6.title', body: 'welcome.f6.body' },
];

const STEPS: { title: StringKey; body: StringKey }[] = [
  { title: 'welcome.step1.title', body: 'welcome.step1.body' },
  { title: 'welcome.step2.title', body: 'welcome.step2.body' },
  { title: 'welcome.step3.title', body: 'welcome.step3.body' },
];

/** The quick-add tiles, most asked-for first: insurance, passport and visa, warranties, darshan, then health. */
const QUICK: CategoryId[] = [
  'insurance',
  'travel',
  'warranty',
  'bookings',
  'medicines',
  'checkups',
  'vehicle',
  'recharges',
  'subscriptions',
  'loans',
  'documents',
  'education',
  'kitchen',
  'occasions',
  'custom',
];

/** One quick-add tile, tinted in its category colour, lifting on hover. */
function QuickTile({ id, width }: { id: CategoryId; width: `${number}%` }) {
  const theme = useTheme();
  const [hover, setHover] = useState(false);
  const cat = getCategory(id);
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/reminder/new', params: { category: id } })}
      onHoverIn={() => setHover(true)}
      onHoverOut={() => setHover(false)}
      accessibilityRole="button"
      accessibilityLabel={t(cat.label)}
      style={({ pressed }) => [
        styles.quickItem,
        {
          width,
          backgroundColor: hover ? cat.color + '1A' : theme.surface,
          borderColor: hover ? cat.color : cat.color + '40',
          transform: [{ translateY: hover ? -3 : 0 }, { scale: pressed ? 0.97 : 1 }],
          shadowColor: cat.color,
          shadowOpacity: hover ? 0.25 : 0,
          shadowRadius: 14,
          shadowOffset: { width: 0, height: 6 },
        },
      ]}>
      <View style={[styles.quickStripe, { backgroundColor: cat.color }]} />
      <CategoryIcon id={id} size={46} />
      <T variant="small" style={{ color: theme.text, fontFamily: fonts.semibold, textAlign: 'center', lineHeight: 17 }} numberOfLines={2}>
        {t(cat.label)}
      </T>
    </Pressable>
  );
}

/** A static peek at the app, shown beside the hero on wide screens. */
const PREVIEW: { category: CategoryId; title: string; meta: string; due: string; tone: 'overdue' | 'week' | 'month' }[] = [
  { category: 'recharges', title: 'Jio recharge', meta: 'Amma · ₹299', due: 'Due tomorrow', tone: 'week' },
  { category: 'insurance', title: 'Bike insurance', meta: 'Me · ICICI Lombard', due: 'Due in 5 days', tone: 'week' },
  { category: 'vehicle', title: 'PUC certificate', meta: 'Car', due: 'Due in 12 days', tone: 'month' },
  { category: 'pets', title: 'Rabies vaccine', meta: 'Bruno', due: 'Due in 25 days', tone: 'month' },
];

function Preview() {
  const theme = useTheme();
  return (
    <View style={[styles.preview, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <View style={styles.previewHead}>
        <T variant="label">{t('home.section.week')}</T>
        <View style={[styles.dot, { backgroundColor: theme.accent }]} />
      </View>
      {PREVIEW.map((p) => (
        <View key={p.title} style={[styles.previewRow, { borderColor: theme.border }]}>
          <View style={[styles.previewBar, { backgroundColor: theme.urgency[p.tone] }]} />
          <CategoryIcon id={p.category} size={36} />
          <View style={{ flex: 1 }}>
            <T style={{ fontWeight: '700', fontSize: 15 }}>{p.title}</T>
            <T variant="small">{p.meta}</T>
          </View>
          <T variant="small" style={{ color: theme.urgency[p.tone], fontWeight: '700' }}>
            {p.due}
          </T>
        </View>
      ))}
      <View style={[styles.renewPill, { backgroundColor: theme.primarySoft }]}>
        <Ionicons name="checkmark-circle" size={16} color={theme.primary} />
        <T variant="small" style={{ color: theme.primary, fontWeight: '700' }}>
          {t('detail.renewed')} → {t('repeat.year')}
        </T>
      </View>
    </View>
  );
}

/** First-run screen: explains the idea and gets people to their first reminder. */
export function Welcome({ onSample }: { onSample: () => void }) {
  const theme = useTheme();
  const { account, ready } = useAccount();
  const { width } = useWindowDimensions();
  const wide = width >= 1100;
  const columns = width >= 700 ? 3 : 2;
  const cellWidth = columns === 3 ? '32.3%' : '48.5%';

  return (
    <View style={{ gap: space.xl, marginTop: space.lg }}>
      <View style={[styles.hero, { backgroundColor: theme.hero, borderColor: theme.border, flexDirection: wide ? 'row' : 'column' }]}>
        <View style={[styles.glow, { backgroundColor: theme.accent }]} />
        <View style={{ flex: wide ? 1.1 : undefined, gap: space.lg }}>
          {width < 900 ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: space.sm }}>
              <Wordmark size={26} />
              <DisplayControls />
            </View>
          ) : null}
          <T style={[styles.headline, { color: theme.text, fontSize: width >= 700 ? 36 : 29, lineHeight: width >= 700 ? 44 : 36 }]}>
            {t('welcome.headline')}
          </T>
          <T style={{ color: theme.textMuted, fontSize: 16, lineHeight: 24 }}>{t('welcome.body')}</T>
          <View style={styles.ctaRow}>
            <Button label={t('home.empty.cta')} icon="add" onPress={() => router.push('/reminder/new')} />
            <Button label={t('home.empty.sample')} icon="sparkles" variant="secondary" onPress={onSample} />
          </View>
          {!ready ? null : account ? (
            <View style={[styles.signedIn, { flexWrap: 'wrap' }]}>
              <Avatar name={account.name} picture={account.picture} size={28} />
              <T variant="small" style={{ color: theme.text }}>
                {t('welcome.signedInAs', { name: firstName(account) ?? account.name })}
              </T>
              <Pressable onPress={() => router.push('/features')} accessibilityRole="link" hitSlop={8}>
                <T variant="small" style={{ color: theme.primary, fontFamily: fonts.semibold }}>
                  {t('about.allFeatures')} →
                </T>
              </Pressable>
            </View>
          ) : googleSignInAvailable ? (
            <View style={{ alignSelf: 'flex-start' }}>
              <GoogleButton onPress={() => router.push('/sign-in')} label={t('welcome.signIn')} />
            </View>
          ) : null}
        </View>
        {wide ? (
          <View style={{ flex: 1, justifyContent: 'center' }}>
            <Preview />
          </View>
        ) : null}
      </View>

      {Platform.OS === 'web' ? (
        <View style={[styles.note, { backgroundColor: theme.primarySoft }]}>
          <Ionicons name="information-circle" size={20} color={theme.primary} />
          <T variant="small" style={{ flex: 1, color: theme.text }}>
            {t('welcome.webNote')}
          </T>
        </View>
      ) : null}

      <View>
        <T variant="label" style={{ marginBottom: space.sm }}>
          {t('home.quickAdd')}
        </T>
        <View style={styles.grid}>
          {QUICK.map((id) => (
            <QuickTile key={id} id={id} width={width >= 700 ? '19.1%' : '31.8%'} />
          ))}
        </View>
      </View>

      <View>
        <T variant="label" style={{ marginBottom: space.sm }}>
          {t('welcome.how')}
        </T>
        <View style={styles.grid}>
          {STEPS.map((s, i) => (
            <View
              key={s.title}
              style={[styles.feature, { width: width >= 700 ? '32.3%' : '100%', backgroundColor: theme.surface, borderColor: theme.border }]}>
              <View style={[styles.stepNum, { backgroundColor: theme.accent }]}>
                <T style={{ color: '#fff', fontFamily: fonts.bold, fontSize: 15 }}>{i + 1}</T>
              </View>
              <T style={{ fontFamily: fonts.semibold }}>{t(s.title)}</T>
              <T variant="small" style={{ lineHeight: 19 }}>
                {t(s.body)}
              </T>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.grid}>
        {FEATURES.map((f) => (
          <View key={f.title} style={[styles.feature, { width: cellWidth, backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={[styles.featureIcon, { backgroundColor: theme.primarySoft }]}>
              <Ionicons name={f.icon} size={20} color={theme.primary} />
            </View>
            <T style={{ fontFamily: fonts.semibold }}>{t(f.title)}</T>
            <T variant="small" style={{ lineHeight: 19 }}>
              {t(f.body)}
            </T>
          </View>
        ))}
      </View>

      <View style={[styles.footer, { backgroundColor: theme.primary }]}>
        <Ionicons name="shield-checkmark" size={26} color="#fff" />
        <T style={{ color: '#fff', fontFamily: fonts.semibold, fontSize: 16, flex: 1, minWidth: 200 }}>{t('welcome.openSource')}</T>
        <View style={styles.ctaRow}>
          <Pressable onPress={() => router.push('/about')} style={styles.footerLink} accessibilityRole="link">
            <T style={{ color: '#fff', fontWeight: '700' }}>{t('welcome.learnMore')}</T>
          </Pressable>
          <Pressable onPress={() => router.push('/features')} style={styles.footerLink} accessibilityRole="link">
            <Ionicons name="sparkles" size={16} color="#fff" />
            <T style={{ color: '#fff', fontWeight: '700' }}>{t('features.nav')}</T>
          </Pressable>
          <Pressable onPress={() => router.push('/support')} style={styles.footerLink} accessibilityRole="link">
            <Ionicons name="cafe" size={16} color="#fff" />
            <T style={{ color: '#fff', fontWeight: '700' }}>{t('support.nav')}</T>
          </Pressable>
          <Pressable onPress={() => Linking.openURL(REPO_URL)} style={styles.footerLink} accessibilityRole="link">
            <Ionicons name="logo-github" size={16} color="#fff" />
            <T style={{ color: '#fff', fontWeight: '700' }}>GitHub</T>
          </Pressable>
        </View>
      </View>
      <View style={{ marginBottom: space.xl }}>
        <LegalLinks />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: radius.lg, padding: space.xl, gap: space.xl, overflow: 'hidden', borderWidth: 1 },
  glow: { position: 'absolute', right: -90, top: -90, width: 240, height: 240, borderRadius: 120, opacity: 0.08 },
  headline: { fontFamily: fonts.display, letterSpacing: -0.8 },
  ctaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, alignItems: 'center' },
  signedIn: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  note: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start', padding: space.md, borderRadius: radius.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, justifyContent: 'space-between' },
  quickItem: { alignItems: 'center', gap: space.sm, paddingTop: space.lg + 2, paddingBottom: space.lg, paddingHorizontal: space.xs, borderRadius: radius.md, borderWidth: 1, overflow: 'hidden', minHeight: 118 },
  quickStripe: { position: 'absolute', top: 0, left: 0, right: 0, height: 3 },
  feature: { padding: space.lg, borderRadius: radius.md, borderWidth: 1, gap: space.sm },
  featureIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  stepNum: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  preview: { borderRadius: radius.lg, borderWidth: 1, padding: space.lg, gap: space.sm, shadowColor: '#0F766E', shadowOpacity: 0.12, shadowRadius: 24, shadowOffset: { width: 0, height: 12 } },
  previewHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  previewRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm, paddingLeft: space.sm, borderBottomWidth: 1, overflow: 'hidden' },
  previewBar: { position: 'absolute', left: 0, top: 10, bottom: 10, width: 3, borderRadius: 2 },
  renewPill: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingHorizontal: space.md, paddingVertical: 6, borderRadius: radius.pill, marginTop: space.sm },
  footer: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.md, padding: space.xl, borderRadius: radius.lg },
  footerLink: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: 'rgba(255,255,255,0.5)', paddingHorizontal: space.md, paddingVertical: 8, borderRadius: radius.md },
});
