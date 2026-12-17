import { useColorScheme } from 'react-native';

import type { Urgency } from '@/lib/types';

const light = {
  background: '#F6F5FB',
  surface: '#FFFFFF',
  surfaceAlt: '#EEEDF7',
  border: '#E3E1EF',
  text: '#16142B',
  textMuted: '#6B6880',
  primary: '#4338CA',
  primaryText: '#FFFFFF',
  primarySoft: '#E6E4FB',
  accent: '#F59E0B',
  danger: '#DC2626',
  urgency: {
    overdue: '#DC2626',
    week: '#EA7A0C',
    month: '#CA8A04',
    later: '#16A34A',
    done: '#94A3B8',
  } as Record<Urgency, string>,
};

const dark: typeof light = {
  background: '#0F0E1A',
  surface: '#1A1929',
  surfaceAlt: '#252338',
  border: '#2F2D45',
  text: '#F3F2FA',
  textMuted: '#A3A0B8',
  primary: '#8B85F5',
  primaryText: '#0F0E1A',
  primarySoft: '#2A2750',
  accent: '#FBBF24',
  danger: '#F87171',
  urgency: {
    overdue: '#F87171',
    week: '#FB923C',
    month: '#FACC15',
    later: '#4ADE80',
    done: '#64748B',
  },
};

export type Theme = typeof light;

export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? dark : light;
}

export const radius = { sm: 8, md: 14, lg: 20, pill: 999 };
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
export const MAX_WIDTH = 760;
