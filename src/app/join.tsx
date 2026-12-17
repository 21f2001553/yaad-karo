import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, StyleSheet, TextInput, View } from 'react-native';

import { Button, Card, Screen, T, notify } from '@/components/ui';
import { t } from '@/i18n';
import { parseInvite } from '@/lib/family-share';
import { useAccount } from '@/state/account-context';
import { useFamilyShare } from '@/state/family-share';
import { useReminders } from '@/state/reminders-context';
import { fonts, radius, space, useTheme } from '@/theme';

/** Opened from an invite link: .../join#<id>.<secret>. The secret stays in the browser. */
export default function JoinScreen() {
  const theme = useTheme();
  const params = useLocalSearchParams<{ code?: string }>();
  const share = useFamilyShare();
  const { account } = useAccount();
  const { reminders } = useReminders();
  const [hash] = useState(() => (Platform.OS === 'web' && typeof window !== 'undefined' ? window.location.hash : ''));
  const invite = parseInvite(params.code ?? hash);
  const [info, setInfo] = useState<{ name: string; reminders: number; members: number } | null>(null);
  const [error, setError] = useState('');
  const [myName, setMyName] = useState<string | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const name = myName ?? account?.name?.split(' ')[0] ?? '';

  // Take the secret out of the address bar, so it is not left in history or screenshots.
  useEffect(() => {
    if (!hash || typeof window === 'undefined') return;
    const timer = setTimeout(() => window.history.replaceState(window.history.state, '', window.location.pathname), 800);
    return () => clearTimeout(timer);
  }, [hash]);

  useEffect(() => {
    if (!invite || !share.available) return;
    share
      .preview(invite)
      .then(setInfo)
      .catch((e: Error) => setError(e.message === 'offline' ? t('share.offline') : e.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once per invite
  }, [invite?.id, share.available]);

  const already = share.share?.id === invite?.id;

  const join = async () => {
    if (!invite) return;
    if (!name.trim()) {
      notify(t('share.needName'));
      return;
    }
    setBusy(true);
    try {
      await share.join(invite, name);
      notify(t('share.joined', { family: info?.name ?? '' }));
      router.replace('/family');
    } catch (e) {
      notify((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const mine = reminders.length;

  return (
    <Screen edges={['bottom']}>
      <View style={[styles.hero, { backgroundColor: theme.hero, borderColor: theme.border }]}>
        <View style={[styles.badge, { backgroundColor: theme.accent }]}>
          <Ionicons name="people" size={30} color="#fff" />
        </View>
        {!share.available ? (
          <T style={{ textAlign: 'center' }}>{t('share.webOnly')}</T>
        ) : !invite ? (
          <T style={{ textAlign: 'center' }}>{t('share.badLink')}</T>
        ) : error ? (
          <T style={{ textAlign: 'center', color: theme.danger }}>{error}</T>
        ) : !info ? (
          <T variant="muted">{t('share.opening')}</T>
        ) : (
          <>
            <T variant="small">{t('share.invitedTo')}</T>
            <T style={{ fontFamily: fonts.display, fontSize: 26, textAlign: 'center' }}>{info.name}</T>
            <T variant="muted" style={{ textAlign: 'center' }}>
              {t('share.contains', { r: info.reminders, m: info.members })}
            </T>
          </>
        )}
      </View>

      {invite && info && !already ? (
        <Card style={{ gap: space.md, marginTop: space.lg }}>
          <T variant="label">{t('share.yourName')}</T>
          <TextInput
            value={name}
            onChangeText={setMyName}
            placeholder={t('share.yourNameHint')}
            placeholderTextColor={theme.textMuted}
            style={[styles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.background }]}
          />
          {mine ? <T variant="small">{mine === 1 ? t('share.mergeNoteOne') : t('share.mergeNote', { n: mine })}</T> : null}
          {share.share ? <T variant="small" style={{ color: theme.danger }}>{t('share.switchNote', { family: share.share.familyName })}</T> : null}
          <Button label={busy ? t('share.joining') : t('share.joinCta', { family: info.name })} icon="enter" onPress={() => void join()} />
          <View style={styles.point}>
            <Ionicons name="lock-closed" size={14} color={theme.textMuted} />
            <T variant="small" style={{ flex: 1 }}>
              {t('share.point2')}
            </T>
          </View>
        </Card>
      ) : null}
      {already ? <Button label={t('share.openFamily')} icon="people" style={{ marginTop: space.lg }} onPress={() => router.replace('/family')} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { marginTop: space.lg, padding: space.xl, borderRadius: radius.lg, borderWidth: 1, gap: space.sm, alignItems: 'center' },
  badge: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', marginBottom: space.sm },
  input: { borderWidth: 1, borderRadius: radius.md, paddingHorizontal: space.lg, paddingVertical: 12, fontSize: 16 },
  point: { flexDirection: 'row', gap: space.sm, alignItems: 'center' },
});
