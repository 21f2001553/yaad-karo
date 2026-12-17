import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Linking, StyleSheet, TextInput, View } from 'react-native';

import { Button, Card, T, confirmAction, notify } from '@/components/ui';
import { t } from '@/i18n';
import { parseInvite } from '@/lib/family-share';
import { useAccount } from '@/state/account-context';
import { useFamily } from '@/state/family-context';
import { useFamilyShare } from '@/state/family-share';
import { fonts, radius, space, useTheme } from '@/theme';

async function copy(text: string): Promise<boolean> {
  try {
    await globalThis.navigator?.clipboard?.writeText(text);
    return true;
  } catch {
    return false;
  }
}

function timeAgo(d?: Date): string {
  if (!d) return '';
  const s = Math.round((Date.now() - d.getTime()) / 1000);
  if (s < 60) return t('share.justNow');
  return t('share.minutesAgo', { n: Math.round(s / 60) });
}

/** The top of the Family tab: start a shared family list, or manage the one you are in. */
export function FamilyShareCard() {
  const theme = useTheme();
  const { account } = useAccount();
  const { members } = useFamily();
  const share = useFamilyShare();
  const [familyName, setFamilyName] = useState('');
  const [myName, setMyName] = useState<string | undefined>(undefined);
  const [link, setLink] = useState('');
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);

  const input = [styles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.background }];
  const name = myName ?? account?.name?.split(' ')[0] ?? '';

  if (!share.ready) return null;

  if (!share.available) {
    return (
      <Card style={{ gap: space.sm, backgroundColor: theme.hero }}>
        <T style={{ fontFamily: fonts.semibold }}>{t('share.title')}</T>
        <T variant="small">{t('share.webOnly')}</T>
      </Card>
    );
  }

  if (share.share) {
    const s = share.share;
    const url = share.inviteUrl ?? '';
    const message = t('share.inviteMessage', { family: s.familyName, name: s.myName, link: url });
    const withEmail = members.filter((m) => m.email && m.relation !== 'self');
    const statusText =
      share.status === 'syncing'
        ? t('share.syncing')
        : share.status === 'offline'
          ? t('share.offline')
          : share.status === 'error'
            ? t('share.error')
            : share.status === 'deleted'
              ? t('share.deleted')
              : t('share.synced', { when: timeAgo(share.lastSynced) });
    const statusColor = share.status === 'ok' || share.status === 'syncing' || share.status === 'idle' ? theme.primary : theme.danger;
    return (
      <View style={[styles.hero, { backgroundColor: theme.hero, borderColor: theme.border }]}>
        <View style={styles.head}>
          <View style={[styles.badge, { backgroundColor: theme.primary }]}>
            <Ionicons name="people" size={22} color="#fff" />
          </View>
          <View style={{ flex: 1 }}>
            <T style={{ fontFamily: fonts.display, fontSize: 20 }}>{s.familyName}</T>
            <T variant="small">{t('share.youAre', { name: s.myName })}</T>
          </View>
        </View>
        <View style={styles.statusRow}>
          <Ionicons name={share.status === 'ok' ? 'cloud-done' : share.status === 'syncing' ? 'sync' : 'cloud-offline'} size={16} color={statusColor} />
          <T variant="small" style={{ color: statusColor, flex: 1 }}>
            {statusText}
          </T>
          <Ionicons name="lock-closed" size={14} color={theme.textMuted} />
          <T variant="small">{t('share.encrypted')}</T>
        </View>

        <T style={{ fontFamily: fonts.semibold }}>{t('share.inviteTitle')}</T>
        <T variant="small" style={{ lineHeight: 19 }}>{t('share.inviteBody')}</T>
        <View style={styles.row}>
          <Button label="WhatsApp" icon="logo-whatsapp" onPress={() => Linking.openURL(`https://wa.me/?text=${encodeURIComponent(message)}`)} />
          <Button
            label={t('share.email')}
            icon="mail"
            variant="secondary"
            onPress={() => Linking.openURL(`mailto:?subject=${encodeURIComponent(t('share.emailSubject', { family: s.familyName }))}&body=${encodeURIComponent(message)}`)}
          />
          <Button label={t('share.copy')} icon="copy" variant="secondary" onPress={async () => notify((await copy(url)) ? t('share.copied') : url)} />
        </View>
        {withEmail.length ? (
          <View style={styles.row}>
            {withEmail.map((m) => (
              <Button
                key={m.id}
                label={t('share.emailTo', { name: m.name })}
                icon="paper-plane"
                variant="ghost"
                onPress={() =>
                  Linking.openURL(
                    `mailto:${encodeURIComponent(m.email ?? '')}?subject=${encodeURIComponent(t('share.emailSubject', { family: s.familyName }))}&body=${encodeURIComponent(message)}`,
                  )
                }
              />
            ))}
          </View>
        ) : null}

        <View style={[styles.divider, { backgroundColor: theme.border }]} />
        <View style={styles.row}>
          <Button label={t('share.syncNow')} icon="sync" variant="ghost" onPress={() => void share.syncNow()} />
          <Button
            label={t('share.leave')}
            icon="exit-outline"
            variant="ghost"
            onPress={() => confirmAction(t('share.leaveConfirm'), t('share.leave'), () => void share.leave(), t('common.cancel'))}
          />
          <Button
            label={t('share.delete')}
            icon="trash-outline"
            variant="danger"
            onPress={() =>
              confirmAction(
                t('share.deleteConfirm'),
                t('share.delete'),
                () => void share.deleteForEveryone().catch((e: Error) => notify(e.message)),
                t('common.cancel'),
              )
            }
          />
        </View>
      </View>
    );
  }

  const start = async () => {
    if (!name.trim()) {
      notify(t('share.needName'));
      return;
    }
    setBusy(true);
    try {
      await share.create(familyName, name);
      notify(t('share.created'));
    } catch (e) {
      notify((e as Error).message === 'offline' ? t('share.offline') : (e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const openLink = () => {
    const invite = parseInvite(link);
    if (!invite) {
      notify(t('share.badLink'));
      return;
    }
    router.push({ pathname: '/join', params: { code: `${invite.id}.${invite.secret}` } });
  };

  return (
    <View style={[styles.hero, { backgroundColor: theme.hero, borderColor: theme.border }]}>
      <View style={styles.head}>
        <View style={[styles.badge, { backgroundColor: theme.accent }]}>
          <Ionicons name="people" size={22} color="#fff" />
        </View>
        <View style={{ flex: 1 }}>
          <T style={{ fontFamily: fonts.display, fontSize: 20 }}>{t('share.title')}</T>
          <T variant="small">{t('share.subtitle')}</T>
        </View>
      </View>
      <View style={{ gap: 6 }}>
        {(['share.point1', 'share.point2', 'share.point3'] as const).map((k) => (
          <View key={k} style={styles.point}>
            <Ionicons name="checkmark-circle" size={16} color={theme.primary} />
            <T variant="small" style={{ flex: 1, lineHeight: 19 }}>
              {t(k)}
            </T>
          </View>
        ))}
      </View>

      {open ? (
        <View style={{ gap: space.sm }}>
          <TextInput value={familyName} onChangeText={setFamilyName} placeholder={t('share.familyPlaceholder')} placeholderTextColor={theme.textMuted} style={input} />
          <TextInput value={name} onChangeText={setMyName} placeholder={t('share.yourName')} placeholderTextColor={theme.textMuted} style={input} />
          <View style={styles.row}>
            <Button label={busy ? t('share.creating') : t('share.create')} icon="people" onPress={() => void start()} />
            <Button label={t('common.cancel')} variant="ghost" onPress={() => setOpen(false)} />
          </View>
        </View>
      ) : (
        <Button label={t('share.start')} icon="people" onPress={() => setOpen(true)} />
      )}

      <View style={[styles.divider, { backgroundColor: theme.border }]} />
      <T variant="small" style={{ fontFamily: fonts.semibold }}>{t('share.haveLink')}</T>
      <View style={[styles.row, { flexWrap: 'nowrap' }]}>
        <TextInput
          value={link}
          onChangeText={setLink}
          placeholder={t('share.pastePlaceholder')}
          placeholderTextColor={theme.textMuted}
          autoCapitalize="none"
          style={[input, { flex: 1 }]}
          onSubmitEditing={openLink}
        />
        <Button label={t('share.join')} variant="secondary" onPress={openLink} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { padding: space.lg, borderRadius: radius.lg, borderWidth: 1, gap: space.md },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  badge: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, alignItems: 'center' },
  point: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' },
  divider: { height: 1, marginVertical: space.xs },
  input: { borderWidth: 1, borderRadius: radius.md, paddingHorizontal: space.lg, paddingVertical: 12, fontSize: 16 },
});
