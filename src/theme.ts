import { useColorScheme } from 'react-native';

import type { Urgency } from '@/lib/types';

const light = {
  background: '#FFFBF5',
  surface: '#FFFFFF',
  surfaceAlt: '#F4EFE6',
  border: '#ECE4D6',
  text: '#13302D',
  textMuted: '#5F6F6C',
  primary: '#0F766E',
  primaryText: '#FFFFFF',
  primarySoft: '#DDF2EE',
  accent: '#F97316',
  accentSoft: '#FFEDD5',
  hero: '#FFF7ED',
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
  background: '#0B1716',
  surface: '#122321',
  surfaceAlt: '#1A2F2C',
  border: '#24403C',
  text: '#ECF6F4',
  textMuted: '#9DB5B1',
  primary: '#2DD4BF',
  primaryText: '#062421',
  primarySoft: '#123E39',
  accent: '#FB923C',
  accentSoft: '#3A2414',
  hero: '#13211F',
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
export const WIDE_WIDTH = 1060;

/** Poppins for headings, loaded in the root layout. Body text keeps the system font. */
export const fonts = {
  display: 'Poppins_800ExtraBold',
  bold: 'Poppins_700Bold',
  semibold: 'Poppins_600SemiBold',
};
