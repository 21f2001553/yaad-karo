import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { t } from '@/i18n';
import { sameName } from '@/lib/family';
import { photoPickAvailable, pickPhoto } from '@/lib/pick-photo';
import { useAccount } from '@/state/account-context';
import { useFamily } from '@/state/family-context';
import { useReminders } from '@/state/reminders-context';
import { radius, space, useTheme } from '@/theme';
import { Avatar } from './brand';
import { Button, T, notify } from './ui';

/** Edit your name and photo. Your email is how you sign in, so it stays as it is. */
export function ProfileEditor({ onDone }: { onDone: () => void }) {
  const theme = useTheme();
  const { account, updateProfile } = useAccount();
  const family = useFamily();
  const { renamePerson } = useReminders();
  const [name, setName] = useState(account?.name ?? '');
  const [picture, setPicture] = useState<string | undefined>(account?.picture);
  if (!account) return null;

  const choose = async () => {
    try {
      const p = await pickPhoto();
      if (p) setPicture(p);
    } catch (e) {
      notify(e instanceof Error ? e.message : String(e));
    }
  };

  const save = () => {
    const clean = name.trim();
    if (!clean) {
      notify(t('profile.nameNeeded'));
      return;
    }
    // "Me" in the family list follows the new name, along with their reminders.
    const first = account.name.split(' ')[0];
    const me = family.members.find((m) => m.relation === 'self' && (sameName(m.name, account.name) || sameName(m.name, first)));
    if (me) {
      const next = sameName(me.name, account.name) ? clean : clean.split(' ')[0];
      if (next !== me.name) {
        family.update(me.id, { name: next });
        renamePerson(me.name, next);
      }
    }
    updateProfile({ name: clean, picture: picture ?? null });
    notify(t('profile.saved'));
    onDone();
  };

  return (
    <View style={{ gap: space.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, flexWrap: 'wrap' }}>
        <Avatar name={name || account.name} picture={picture} size={64} />
        <View style={{ gap: space.xs, flexDirection: 'row', flexWrap: 'wrap' }}>
          {photoPickAvailable ? <Button label={t('profile.photo')} variant="secondary" icon="camera" onPress={choose} /> : null}
          {picture ? <Button label={t('profile.removePhoto')} variant="ghost" icon="close-circle-outline" onPress={() => setPicture(undefined)} /> : null}
        </View>
      </View>
      <View style={{ gap: space.xs }}>
        <T variant="label">{t('profile.name')}</T>
        <TextInput
          value={name}
          onChangeText={setName}
          autoComplete="name"
          maxLength={60}
          accessibilityLabel={t('profile.name')}
          style={{
            borderWidth: 1,
            borderColor: theme.border,
            borderRadius: radius.md,
            paddingHorizontal: space.lg,
            paddingVertical: 12,
            fontSize: 16,
            color: theme.text,
            backgroundColor: theme.background,
          }}
        />
      </View>
      <T variant="small">{t('profile.emailNote', { email: account.email })}</T>
      <View style={{ flexDirection: 'row', gap: space.sm }}>
        <Button label={t('common.save')} icon="checkmark" onPress={save} style={{ flex: 1 }} />
        <Button label={t('common.cancel')} variant="secondary" onPress={onDone} style={{ flex: 1 }} />
      </View>
    </View>
  );
}
