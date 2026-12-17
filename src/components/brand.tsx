import Ionicons from '@expo/vector-icons/Ionicons';
import { Image, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { t } from '@/i18n';
import { initials } from '@/lib/family';
import { fonts, radius, space, useTheme } from '@/theme';

/** The bell-and-diya mark. */
export function Logo({ size = 40 }: { size?: number }) {
  return (
    <Image
      source={require('@/assets/brand/mark.png')}
      style={{ width: size, height: size }}
      accessibilityLabel={t('appName')}
      accessibilityIgnoresInvertColors
    />
  );
}

/** Mark plus the two-tone "Yaad Karo" wordmark, with याद करो underneath. */
export function Wordmark({ size = 28, showMeaning = true, style }: { size?: number; showMeaning?: boolean; style?: ViewStyle }) {
  const theme = useTheme();
  return (
    <View style={[styles.row, { gap: size * 0.35 }, style]}>
      <Logo size={size * 1.6} />
      <View>
        <Text style={{ fontFamily: fonts.display, fontSize: size, lineHeight: size * 1.2, letterSpacing: -size * 0.03 }}>
          <Text style={{ color: theme.primary }}>Yaad </Text>
          <Text style={{ color: theme.accent }}>Karo</Text>
        </Text>
        {showMeaning ? (
          <Text style={{ color: theme.accent, fontSize: size * 0.42, fontWeight: '700', marginTop: -2 }}>याद करो · remember it</Text>
        ) : null}
      </View>
    </View>
  );
}

/** Google's sign-in button, following their branding: white, the G, and "Continue with Google". */
export function GoogleButton({ onPress, label, disabled }: { onPress: () => void; label?: string; disabled?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [styles.google, { opacity: disabled ? 0.6 : pressed ? 0.85 : 1 }]}>
      <Image source={require('@/assets/brand/google-g.png')} style={{ width: 20, height: 20 }} accessibilityIgnoresInvertColors />
      <Text style={styles.googleText}>{label ?? t('signin.google')}</Text>
    </Pressable>
  );
}

/** A round photo, or coloured initials when there is no photo. */
export function Avatar({ name, picture, color, size = 40, icon }: { name: string; picture?: string; color?: string; size?: number; icon?: string }) {
  const theme = useTheme();
  const bg = color ?? theme.primary;
  if (picture) {
    return <Image source={{ uri: picture }} style={{ width: size, height: size, borderRadius: size / 2 }} accessibilityLabel={name} />;
  }
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg + '22', alignItems: 'center', justifyContent: 'center' }}>
      {icon ? (
        <Ionicons name={icon as never} size={size * 0.5} color={bg} />
      ) : (
        <Text style={{ color: bg, fontFamily: fonts.bold, fontSize: size * 0.4 }}>{initials(name)}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  google: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.md,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DADCE0',
    paddingVertical: 12,
    paddingHorizontal: space.xl,
    borderRadius: radius.md,
  },
  googleText: { color: '#1F1F1F', fontSize: 15, fontWeight: '600' },
});
