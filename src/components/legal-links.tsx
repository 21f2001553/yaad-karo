import { router } from 'expo-router';
import { View } from 'react-native';

import { t } from '@/i18n';
import { space, useTheme } from '@/theme';
import { T } from './ui';

/** "Privacy Policy · Terms of Use · Acknowledgements" in small text. */
export function LegalLinks({ center = true, acks = true }: { center?: boolean; acks?: boolean }) {
  const theme = useTheme();
  const link = { color: theme.textMuted, textDecorationLine: 'underline' as const, fontSize: 12 };
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, justifyContent: center ? 'center' : 'flex-start' }}>
      <T style={link} onPress={() => router.push('/privacy')}>
        {t('legal.privacy')}
      </T>
      <T style={link} onPress={() => router.push('/terms')}>
        {t('legal.terms')}
      </T>
      {acks ? (
        <T style={link} onPress={() => router.push('/acknowledgements')}>
          {t('legal.acks')}
        </T>
      ) : null}
    </View>
  );
}
