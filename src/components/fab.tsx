import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { useTheme } from '@/theme';

/** The floating "+" button that opens the add screen. */
export function AddFab({ date }: { date?: string }) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={() => router.push(date ? { pathname: '/reminder/new', params: { date } } : '/reminder/new')}
      accessibilityRole="button"
      accessibilityLabel="Add reminder"
      style={({ pressed }) => [styles.fab, { backgroundColor: theme.primary, opacity: pressed ? 0.85 : 1 }]}>
      <Ionicons name="add" size={30} color={theme.primaryText} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
});
