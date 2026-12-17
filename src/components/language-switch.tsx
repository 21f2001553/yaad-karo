import { Pressable, StyleSheet, View } from 'react-native';

import { T } from '@/components/ui';
import { LOCALES } from '@/i18n';
import { useLocale } from '@/state/locale-context';
import { fonts, radius, useTheme } from '@/theme';

/** A small English / हिन्दी / తెలుగు toggle. */
export function LanguageSwitch() {
  const theme = useTheme();
  const { locale, change } = useLocale();
  return (
    <View style={[styles.wrap, { borderColor: theme.border, backgroundColor: theme.surface }]} accessibilityRole="radiogroup">
      {LOCALES.map((l) => {
        const on = l.id === locale;
        return (
          <Pressable
            key={l.id}
            onPress={() => change(l.id)}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            style={[styles.item, on && { backgroundColor: theme.primary }]}>
            <T style={{ fontSize: 13, fontFamily: fonts.semibold, color: on ? theme.primaryText : theme.text }}>{l.id === 'en' ? 'EN' : l.label}</T>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', borderWidth: 1, borderRadius: radius.pill, padding: 3, alignSelf: 'flex-start' },
  item: { paddingHorizontal: 10, height: 28, justifyContent: 'center', borderRadius: radius.pill },
});
