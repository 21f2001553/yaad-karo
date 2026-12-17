import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Image, Platform, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';

import { t, type StringKey } from '@/i18n';
import { getCategory } from '@/lib/categories';
import type { CategoryId } from '@/lib/types';
import { radius, space, useTheme } from '@/theme';
import { Button, CategoryIcon, T, type IconName } from './ui';

const FEATURES: { icon: IconName; title: StringKey; body: StringKey }[] = [
  { icon: 'flag', title: 'welcome.f1.title', body: 'welcome.f1.body' },
  { icon: 'notifications', title: 'welcome.f2.title', body: 'welcome.f2.body' },
  { icon: 'calendar', title: 'welcome.f3.title', body: 'welcome.f3.body' },
  { icon: 'people', title: 'welcome.f4.title', body: 'welcome.f4.body' },
  { icon: 'lock-closed', title: 'welcome.f5.title', body: 'welcome.f5.body' },
  { icon: 'logo-github', title: 'welcome.f6.title', body: 'welcome.f6.body' },
];

const QUICK: CategoryId[] = ['insurance', 'vehicle', 'recharges', 'documents', 'warranty', 'medicines'];

/** First-run screen: explains the idea and gets people to their first reminder. */
export function Welcome({ onSample }: { onSample: () => void }) {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const columns = width >= 700 ? 3 : 2;
  const cellWidth = columns === 3 ? '32%' : '48.5%';

  return (
    <View style={{ gap: space.xl, marginTop: space.lg }}>
      <View style={[styles.hero, { backgroundColor: theme.primary }]}>
        <View style={styles.brandRow}>
          <Image source={require('@/assets/images/icon.png')} style={styles.logo} accessibilityIgnoresInvertColors />
          <View>
            <T style={styles.brand}>{t('appName')}</T>
            <T style={styles.meaning}>{t('welcome.meaning')}</T>
          </View>
        </View>
        <T style={styles.headline}>{t('welcome.headline')}</T>
        <T style={styles.body}>{t('welcome.body')}</T>
        <View style={styles.ctaRow}>
          <Pressable
            onPress={() => router.push('/reminder/new')}
            accessibilityRole="button"
            style={({ pressed }) => [styles.ctaPrimary, { opacity: pressed ? 0.85 : 1 }]}>
            <Ionicons name="add" size={20} color={theme.primary} />
            <T style={{ color: theme.primary, fontWeight: '800', fontSize: 16 }}>{t('home.empty.cta')}</T>
          </Pressable>
          <Pressable
            onPress={onSample}
            accessibilityRole="button"
            style={({ pressed }) => [styles.ctaGhost, { opacity: pressed ? 0.7 : 1 }]}>
            <Ionicons name="sparkles" size={18} color="#fff" />
            <T style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>{t('home.empty.sample')}</T>
          </Pressable>
        </View>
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
            <Pressable
              key={id}
              onPress={() => router.push({ pathname: '/reminder/new', params: { category: id } })}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.quickItem,
                {
                  width: columns === 3 ? '15.6%' : '31.5%',
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}>
              <CategoryIcon id={id} size={44} />
              <T variant="small" style={{ color: theme.text, fontWeight: '600', textAlign: 'center' }} numberOfLines={2}>
                {t(getCategory(id).label)}
              </T>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.grid}>
        {FEATURES.map((f) => (
          <View
            key={f.title}
            style={[styles.feature, { width: cellWidth, backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={[styles.featureIcon, { backgroundColor: theme.primarySoft }]}>
              <Ionicons name={f.icon} size={20} color={theme.primary} />
            </View>
            <T style={{ fontWeight: '700' }}>{t(f.title)}</T>
            <T variant="small">{t(f.body)}</T>
          </View>
        ))}
      </View>

      <Button label={t('home.empty.cta')} icon="add" onPress={() => router.push('/reminder/new')} />
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: radius.lg, padding: space.xl, gap: space.lg, overflow: 'hidden' },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  logo: { width: 52, height: 52, borderRadius: 14, borderWidth: 2, borderColor: 'rgba(255,255,255,0.35)' },
  brand: { color: '#fff', fontSize: 24, fontWeight: '800' },
  meaning: { color: 'rgba(255,255,255,0.8)', fontSize: 14 },
  headline: { color: '#fff', fontSize: 28, fontWeight: '800', lineHeight: 34, letterSpacing: -0.5 },
  body: { color: 'rgba(255,255,255,0.88)', fontSize: 16, lineHeight: 23 },
  ctaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginTop: space.xs },
  ctaPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    backgroundColor: '#fff',
    paddingVertical: 13,
    paddingHorizontal: space.xl,
    borderRadius: radius.md,
  },
  ctaGhost: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingVertical: 13,
    paddingHorizontal: space.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  note: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start', padding: space.md, borderRadius: radius.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, justifyContent: 'space-between' },
  quickItem: {
    alignItems: 'center',
    gap: space.sm,
    paddingVertical: space.lg,
    paddingHorizontal: space.xs,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  feature: { padding: space.lg, borderRadius: radius.md, borderWidth: 1, gap: space.sm },
  featureIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
});
