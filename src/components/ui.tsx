import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps, ReactNode } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View, type TextProps, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { getCategory } from '@/lib/categories';
import type { CategoryId } from '@/lib/types';
import { MAX_WIDTH, fonts, radius, space, useTheme } from '@/theme';
import { askConfirm, hasFeedbackHost, showToast } from '@/lib/feedback';

export type IconName = ComponentProps<typeof Ionicons>['name'];

/** Page container: safe area, scroll, and a readable max width on tablets and web. */
export function Screen({
  children,
  scroll = true,
  edges = ['top'],
  footer,
  maxWidth = MAX_WIDTH,
}: {
  children: ReactNode;
  scroll?: boolean;
  edges?: Edge[];
  footer?: ReactNode;
  /** Landing pages use a wider column than lists and forms. */
  maxWidth?: number;
}) {
  const theme = useTheme();
  const inner = <View style={[styles.inner, { maxWidth }]}>{children}</View>;
  return (
    <SafeAreaView edges={edges} style={{ flex: 1, backgroundColor: theme.background }}>
      {scroll ? (
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          {inner}
        </ScrollView>
      ) : (
        inner
      )}
      {footer}
    </SafeAreaView>
  );
}

type Variant = 'title' | 'heading' | 'body' | 'muted' | 'small' | 'label';

export function T({ variant = 'body', style, ...props }: TextProps & { variant?: Variant }) {
  const theme = useTheme();
  const color = variant === 'muted' || variant === 'small' || variant === 'label' ? theme.textMuted : theme.text;
  return <Text {...props} style={[textStyles[variant], { color }, style]} />;
}

const textStyles = StyleSheet.create({
  title: { fontSize: 28, fontFamily: fonts.bold, letterSpacing: -0.5 },
  heading: { fontSize: 18, fontFamily: fonts.semibold },
  body: { fontSize: 16 },
  muted: { fontSize: 15 },
  small: { fontSize: 13 },
  label: { fontSize: 12, fontFamily: fonts.semibold, textTransform: 'uppercase', letterSpacing: 0.8 },
});

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const theme = useTheme();
  return (
    <View style={[{ backgroundColor: theme.surface, borderRadius: radius.lg, padding: space.lg, borderWidth: 1, borderColor: theme.border }, style]}>
      {children}
    </View>
  );
}

export function CategoryIcon({ id, size = 40 }: { id: CategoryId; size?: number }) {
  const cat = getCategory(id);
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: cat.color + '22',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <Ionicons name={cat.icon} size={size * 0.52} color={cat.color} />
    </View>
  );
}

export function Chip({
  label,
  selected,
  onPress,
  icon,
  color,
  disabled,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: IconName;
  color?: string;
  disabled?: boolean;
}) {
  const theme = useTheme();
  const tint = color ?? theme.primary;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected, disabled: !!disabled }}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected ? tint : theme.surface,
          borderColor: selected ? tint : theme.border,
          opacity: disabled ? 0.45 : pressed ? 0.75 : 1,
        },
      ]}>
      {icon ? <Ionicons name={icon} size={15} color={selected ? '#fff' : tint} /> : null}
      <Text style={{ color: selected ? '#fff' : theme.text, fontSize: 14, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  style,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  icon?: IconName;
  style?: ViewStyle;
}) {
  const theme = useTheme();
  const bg =
    variant === 'primary' ? theme.primary : variant === 'secondary' ? theme.primarySoft : 'transparent';
  const fg =
    variant === 'primary' ? theme.primaryText : variant === 'danger' ? theme.danger : theme.primary;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg, opacity: pressed ? 0.8 : 1 },
        variant === 'danger' && { borderWidth: 1, borderColor: theme.danger },
        style,
      ]}>
      {icon ? <Ionicons name={icon} size={18} color={fg} /> : null}
      <Text style={{ color: fg, fontSize: 15, fontFamily: fonts.semibold }}>{label}</Text>
    </Pressable>
  );
}

export function Section({ title, children, right }: { title: string; children: ReactNode; right?: ReactNode }) {
  return (
    <View style={{ gap: space.sm, marginTop: space.xl }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <T variant="label">{title}</T>
        {right}
      </View>
      {children}
    </View>
  );
}

/** Cross-platform yes/no. Alert.alert does nothing on the web, so use confirm() there. */
export function confirmAction(message: string, confirmLabel: string, onConfirm: () => void, cancelLabel = 'Cancel') {
  if (hasFeedbackHost()) {
    askConfirm({ message, confirmLabel, cancelLabel, onConfirm });
    return;
  }
  if (Platform.OS === 'web') {
    if (globalThis.confirm?.(message)) onConfirm();
    return;
  }
  Alert.alert(message, undefined, [
    { text: cancelLabel, style: 'cancel' },
    { text: confirmLabel, style: 'destructive', onPress: onConfirm },
  ]);
}

export function notify(message: string) {
  if (hasFeedbackHost()) {
    showToast(message);
    return;
  }
  if (Platform.OS === 'web') {
    globalThis.alert?.(message);
    return;
  }
  Alert.alert(message);
}

const styles = StyleSheet.create({
  inner: { width: '100%', alignSelf: 'center', paddingHorizontal: space.lg },
  scrollContent: { paddingBottom: 120 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
    paddingVertical: 14,
    paddingHorizontal: space.xl,
    borderRadius: radius.md,
  },
});
