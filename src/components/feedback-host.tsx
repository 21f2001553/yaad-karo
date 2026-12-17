import Ionicons from '@expo/vector-icons/Ionicons';
import { useSyncExternalStore } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { closeConfirm, dismissToast, getConfirm, getToasts, subscribeFeedback } from '@/lib/feedback';
import { radius, space, useTheme } from '@/theme';
import { Button, T } from './ui';

/** Draws the in-app toasts and confirm box. Mounted once in the root layout. */
export function FeedbackHost() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const toasts = useSyncExternalStore(subscribeFeedback, getToasts, getToasts);
  const confirm = useSyncExternalStore(subscribeFeedback, getConfirm, getConfirm);

  return (
    <>
      <View pointerEvents="box-none" style={[styles.toasts, { bottom: insets.bottom + 96 }]}>
        {toasts.map((toast) => (
          <Pressable
            key={toast.id}
            onPress={() => dismissToast(toast.id)}
            accessibilityRole="alert"
            accessibilityLiveRegion="polite"
            style={[styles.toast, { backgroundColor: theme.text }]}>
            <Ionicons name="information-circle" size={20} color={theme.primary === '#0F766E' ? '#5EEAD4' : '#0F766E'} />
            <T style={{ flex: 1, color: theme.background, fontSize: 15, lineHeight: 21 }}>{toast.message}</T>
          </Pressable>
        ))}
      </View>

      <Modal visible={!!confirm} transparent animationType="fade" onRequestClose={() => closeConfirm(false)}>
        <Pressable style={styles.backdrop} onPress={() => closeConfirm(false)}>
          <Pressable
            style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}
            onPress={() => undefined}
            accessibilityRole="alert">
            <View style={[styles.icon, { backgroundColor: theme.accentSoft }]}>
              <Ionicons name="help-circle" size={24} color={theme.accent} />
            </View>
            <T style={{ color: theme.text, fontSize: 16, lineHeight: 23, textAlign: 'center' }}>{confirm?.message}</T>
            <View style={styles.row}>
              <Button label={confirm?.cancelLabel ?? ''} variant="secondary" onPress={() => closeConfirm(false)} style={{ flex: 1 }} />
              <Button label={confirm?.confirmLabel ?? ''} variant="danger" onPress={() => closeConfirm(true)} style={{ flex: 1 }} />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  toasts: { position: 'absolute', left: 0, right: 0, alignItems: 'center', gap: space.sm, paddingHorizontal: space.lg, zIndex: 1000 },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    maxWidth: 480,
    width: '100%',
    paddingVertical: space.md,
    paddingHorizontal: space.lg,
    borderRadius: radius.md,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  backdrop: { flex: 1, backgroundColor: 'rgba(5, 20, 18, 0.55)', alignItems: 'center', justifyContent: 'center', padding: space.lg },
  card: { width: '100%', maxWidth: 400, borderRadius: radius.lg, borderWidth: 1, padding: space.xl, gap: space.lg, alignItems: 'center' },
  icon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', gap: space.sm, alignSelf: 'stretch' },
});
