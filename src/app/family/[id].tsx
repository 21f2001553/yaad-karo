import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, View } from 'react-native';

import { EmailCodeVerifier } from '@/components/email-code';
import { MemberAvatar, MemberForm, countLabel, relationLabel } from '@/components/family-ui';
import { ReminderCard } from '@/components/reminder-card';
import { Button, Card, Screen, Section, T, confirmAction, notify } from '@/components/ui';
import { t } from '@/i18n';
import { emailCodeAvailable } from '@/lib/email-code';
import { remindersFor, sameName, whatsappNumber } from '@/lib/family';
import { APP_URL } from '@/config';
import { sortByDue } from '@/lib/reminders';
import { useFamily } from '@/state/family-context';
import { useReminders } from '@/state/reminders-context';
import { space, useTheme } from '@/theme';

export default function MemberScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const family = useFamily();
  const { reminders, today, renew, renamePerson } = useReminders();
  const theme = useTheme();
  const [editing, setEditing] = useState(false);
  const member = family.get(id);

  if (!member) {
    return (
      <Screen>
        <T variant="muted" style={{ marginTop: space.xl }}>
          {family.ready ? t('family.notFound') : ''}
        </T>
      </Screen>
    );
  }

  const mine = remindersFor(member.name, reminders).sort(sortByDue);

  return (
    <Screen edges={[]}>
      <Stack.Screen options={{ title: member.name }} />
      <View style={{ alignItems: 'center', gap: space.sm, paddingTop: space.xl }}>
        <MemberAvatar member={member} size={84} />
        <T variant="title">{member.name}</T>
        <T variant="muted">
          {relationLabel(member.relation)} · {countLabel(mine.length)}
        </T>
      </View>

      {member.email || member.phone ? (
        <Card style={{ gap: space.md, marginTop: space.xl }}>
          {member.email ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
              <Ionicons name="mail-outline" size={18} color={theme.textMuted} />
              <T style={{ flex: 1 }}>{member.email}</T>
              {member.emailVerified ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <Ionicons name="checkmark-circle" size={16} color={theme.urgency.later} />
                  <T variant="small" style={{ color: theme.urgency.later, fontWeight: '700' }}>
                    {t('family.verified')}
                  </T>
                </View>
              ) : null}
            </View>
          ) : null}
          {member.email && !member.emailVerified && emailCodeAvailable ? (
            <View style={{ gap: space.sm, paddingVertical: space.sm }}>
              <T style={{ fontWeight: '700' }}>{t('family.verifyTitle', { name: member.name })}</T>
              <T variant="small" style={{ lineHeight: 19 }}>
                {t('family.verifyBody', { name: member.name })}
              </T>
              <EmailCodeVerifier
                key={member.email}
                email={member.email}
                onVerified={() => {
                  family.update(member.id, { emailVerified: true });
                  notify(t('family.verifiedToast', { name: member.name }));
                }}
              />
            </View>
          ) : null}
          {member.phone ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
              <Ionicons name="call-outline" size={18} color={theme.textMuted} />
              <T style={{ flex: 1 }}>{member.phone}</T>
            </View>
          ) : null}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
            {whatsappNumber(member.phone) ? (
              <Button
                label={t('family.inviteWhatsApp')}
                icon="logo-whatsapp"
                variant="secondary"
                onPress={() =>
                  Linking.openURL(
                    `https://wa.me/${whatsappNumber(member.phone)}?text=${encodeURIComponent(t('family.inviteText', { name: member.name, url: APP_URL }))}`,
                  )
                }
              />
            ) : null}
            {member.email ? (
              <Button
                label={t('family.inviteEmail')}
                icon="mail"
                variant="secondary"
                onPress={() =>
                  Linking.openURL(
                    `mailto:${member.email}?subject=${encodeURIComponent(t('family.inviteSubject'))}&body=${encodeURIComponent(t('family.inviteText', { name: member.name, url: APP_URL }))}`,
                  )
                }
              />
            ) : null}
          </View>
          <T variant="small">{t('family.sharingSoon')}</T>
          <Button label={t('premium.open')} icon="logo-whatsapp" variant="ghost" onPress={() => router.push('/premium')} />
        </Card>
      ) : null}

      {editing ? (
        <Section title={t('family.edit')}>
          <Card>
            <MemberForm
              initial={member}
              submitLabel={t('family.saveChanges')}
              onCancel={() => setEditing(false)}
              onSubmit={(name, relation, contact) => {
                const other = family.find(name);
                if (other && other.id !== member.id) {
                  notify(t('family.duplicate', { name: name.trim() }));
                  return;
                }
                if (!sameName(name, member.name) || name.trim() !== member.name) renamePerson(member.name, name);
                family.update(member.id, { name, relation, email: contact.email, phone: contact.phone });
                setEditing(false);
              }}
            />
          </Card>
        </Section>
      ) : (
        <View style={{ flexDirection: 'row', gap: space.sm, marginTop: space.xl }}>
          <Button
            label={t('family.addFor', { name: member.name })}
            icon="add"
            onPress={() => router.push({ pathname: '/reminder/new', params: { person: member.name } })}
            style={{ flex: 1 }}
          />
          <Button label={t('detail.edit')} icon="create-outline" variant="secondary" onPress={() => setEditing(true)} />
        </View>
      )}

      <Section title={`${t('family.reminders')} · ${mine.length}`}>
        {mine.length ? (
          mine.map((r) => <ReminderCard key={r.id} reminder={r} today={today} onRenew={() => renew(r.id)} />)
        ) : (
          <T variant="muted">{t('family.noReminders', { name: member.name })}</T>
        )}
      </Section>

      <Button
        label={t('family.remove')}
        icon="person-remove-outline"
        variant="ghost"
        style={{ marginTop: space.xl }}
        onPress={() =>
          confirmAction(
            t('family.removeConfirm', { name: member.name }),
            t('family.remove'),
            () => {
              family.remove(member.id);
              if (router.canGoBack()) router.back();
              else router.replace('/family');
            },
            t('common.cancel'),
          )
        }
      />
    </Screen>
  );
}
