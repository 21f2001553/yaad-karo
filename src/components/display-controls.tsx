import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';

import { T } from '@/components/ui';
import { LOCALES, t, type Locale } from '@/i18n';
import { useLocale } from '@/state/locale-context';
import { setThemeMode, useScheme } from '@/state/theme-mode';
import { fonts, radius, space, useTheme } from '@/theme';

/** Languages that cover every page. The others cover the main screens and fall back to English. */
const FULL: Locale[] = ['en', 'hi', 'te'];

/** A round sun/moon button that flips light and dark mode. */
export function ThemeToggle() {
  const theme = useTheme();
  const dark = useScheme() === 'dark';
  return (
    <Pressable
      onPress={() => setThemeMode(dark ? 'light' : 'dark')}
      accessibilityRole="button"
      accessibilityLabel={dark ? t('theme.toLight') : t('theme.toDark')}
      hitSlop={6}
      style={({ pressed }) => [styles.round, { borderColor: theme.border, backgroundColor: pressed ? theme.surfaceAlt : theme.surface }]}>
      <Ionicons name={dark ? 'sunny' : 'moon'} size={17} color={dark ? '#FACC15' : theme.primary} />
    </Pressable>
  );
}

/** A globe button showing the current language; opens a list of all languages. */
export function LanguageMenu() {
  const theme = useTheme();
  const { locale, change } = useLocale();
  const [open, setOpen] = useState(false);
  const { height } = useWindowDimensions();
  const current = LOCALES.find((l) => l.id === locale) ?? LOCALES[0];

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`${t('lang.choose')}: ${current.label}`}
        hitSlop={6}
        style={({ pressed }) => [styles.pill, { borderColor: theme.border, backgroundColor: pressed ? theme.surfaceAlt : theme.surface }]}>
        <Ionicons name="globe-outline" size={17} color={theme.primary} />
        <T style={{ fontSize: 13, fontFamily: fonts.semibold, color: theme.text }}>{current.short}</T>
        <Ionicons name="chevron-down" size={13} color={theme.textMuted} />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)} accessibilityLabel={t('common.cancel')}>
          <Pressable style={[styles.sheet, { backgroundColor: theme.surface, borderColor: theme.border }]} onPress={() => undefined}>
            <View style={styles.sheetHead}>
              <View style={[styles.globe, { backgroundColor: theme.primarySoft }]}>
                <Ionicons name="globe" size={20} color={theme.primary} />
              </View>
              <T style={{ flex: 1, fontSize: 18, fontFamily: fonts.bold, color: theme.text }}>{t('lang.choose')}</T>
              <Pressable onPress={() => setOpen(false)} accessibilityRole="button" accessibilityLabel={t('common.cancel')} hitSlop={10}>
                <Ionicons name="close" size={22} color={theme.textMuted} />
              </Pressable>
            </View>
            <ScrollView style={{ maxHeight: Math.max(260, height - 190) }} contentContainerStyle={styles.grid}>
              {LOCALES.map((l) => {
                const on = l.id === locale;
                return (
                  <Pressable
                    key={l.id}
                    onPress={() => {
                      setOpen(false);
                      if (!on) change(l.id);
                    }}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: on }}
                    accessibilityLabel={`${l.label}, ${l.english}`}
                    style={({ pressed }) => [
                      styles.option,
                      {
                        borderColor: on ? theme.primary : theme.border,
                        backgroundColor: on ? theme.primarySoft : pressed ? theme.surfaceAlt : theme.surface,
                      },
                    ]}>
                    <View style={[styles.badge, { backgroundColor: on ? theme.primary : theme.surfaceAlt }]}>
                      <T style={{ fontSize: 13, fontFamily: fonts.bold, color: on ? theme.primaryText : theme.text }}>{l.short}</T>
                    </View>
                    <View style={{ flex: 1 }}>
                      <T style={{ fontSize: 15, fontFamily: fonts.semibold, color: theme.text }} numberOfLines={1}>
                        {l.label}
                      </T>
                      <T variant="small" style={{ color: theme.textMuted }} numberOfLines={1}>
                        {l.english}
                      </T>
                    </View>
                    {on ? <Ionicons name="checkmark-circle" size={20} color={theme.primary} /> : null}
                  </Pressable>
                );
              })}
            </ScrollView>
            {!FULL.includes(locale) ? (
              <T variant="small" style={{ color: theme.textMuted, marginTop: space.md, lineHeight: 18 }}>
                {t('lang.partial')}
              </T>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

/** The language menu and the light/dark button, side by side. */
export function DisplayControls() {
  return (
    <View style={styles.row}>
      <LanguageMenu />
      <ThemeToggle />
    </View>
  );
}

export { FULL as FULL_LOCALES };

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  round: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 36, paddingHorizontal: 12, borderRadius: radius.pill, borderWidth: 1 },
  backdrop: { flex: 1, backgroundColor: 'rgba(5, 20, 18, 0.55)', alignItems: 'center', justifyContent: 'center', padding: space.lg },
  sheet: { width: '100%', maxWidth: 520, borderRadius: radius.lg, borderWidth: 1, padding: space.lg },
  sheetHead: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginBottom: space.md },
  globe: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  option: { flexGrow: 1, flexBasis: 200, flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, borderRadius: radius.md, borderWidth: 1 },
  badge: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
});
