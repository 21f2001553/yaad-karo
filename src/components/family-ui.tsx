import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { t, type StringKey } from '@/i18n';
import { dueLabel } from '@/lib/format';
import { RELATIONS, isEmail, relationIcon, remindersFor, type FamilyMember, type Relation } from '@/lib/family';
import { sortByDue, urgencyOf } from '@/lib/reminders';
import type { Reminder } from '@/lib/types';
import { radius, space, useTheme } from '@/theme';
import { Avatar } from './brand';
import { Button, Chip, T, type IconName } from './ui';

export function relationLabel(relation: Relation): string {
  return t(`relation.${relation}` as StringKey);
}

export function MemberAvatar({ member, size = 44 }: { member: FamilyMember; size?: number }) {
  const icon = member.relation === 'other' || member.relation === 'self' || member.relation === 'spouse' || member.relation === 'parent' || member.relation === 'child' || member.relation === 'sibling' || member.relation === 'grandparent'
    ? undefined
    : relationIcon(member.relation);
  return <Avatar name={member.name} color={member.color} size={size} icon={icon} />;
}

export function countLabel(n: number): string {
  return n === 0 ? t('family.count.none') : n === 1 ? t('family.count.one') : t('family.count.n', { n });
}

/** One family member with their reminder count and what is due next. */
export function MemberCard({ member, reminders, today }: { member: FamilyMember; reminders: Reminder[]; today: string }) {
  const theme = useTheme();
  const mine = remindersFor(member.name, reminders).filter((r) => r.status === 'active').sort(sortByDue);
  const overdue = mine.filter((r) => urgencyOf(r, today) === 'overdue').length;
  const next = mine[0];
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/family/[id]', params: { id: member.id } })}
      accessibilityRole="button"
      style={({ pressed }) => [styles.card, { backgroundColor: theme.surface, borderColor: theme.border, opacity: pressed ? 0.85 : 1 }]}>
      <MemberAvatar member={member} />
      <View style={{ flex: 1, gap: 2 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
          <T style={{ fontWeight: '700' }} numberOfLines={1}>
            {member.name}
          </T>
          {member.name.toLowerCase() !== relationLabel(member.relation).toLowerCase() ? (
            <View style={[styles.badge, { backgroundColor: member.color + '1A' }]}>
              <T style={{ fontSize: 11, fontWeight: '700', color: member.color }}>{relationLabel(member.relation)}</T>
            </View>
          ) : null}
        </View>
        <T variant="small" numberOfLines={1}>
          {countLabel(mine.length)}
          {overdue ? ' · ' : ''}
          {overdue ? <T variant="small" style={{ color: theme.urgency.overdue, fontWeight: '700' }}>{t('family.overdue', { n: overdue })}</T> : null}
        </T>
        {next ? (
          <T variant="small" numberOfLines={1} style={{ color: theme.urgency[urgencyOf(next, today)] }}>
            {t('family.nextDue', { title: next.title, due: dueLabel(next, today).toLowerCase() })}
          </T>
        ) : null}
      </View>
      <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
    </Pressable>
  );
}

/** Name, relation and colour. Used to add and to edit a member. */
export function MemberForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial?: { name: string; relation: Relation; email?: string; phone?: string };
  submitLabel: string;
  onSubmit: (name: string, relation: Relation, contact: { email?: string; phone?: string }) => void;
  onCancel?: () => void;
}) {
  const theme = useTheme();
  const [name, setName] = useState(initial?.name ?? '');
  const [relation, setRelation] = useState<Relation>(initial?.relation ?? 'parent');
  const [email, setEmail] = useState(initial?.email ?? '');
  const [phone, setPhone] = useState(initial?.phone ?? '');
  const person = relation !== 'pet' && relation !== 'vehicle' && relation !== 'home';
  const emailBad = email.trim() !== '' && !isEmail(email);
  const ok = name.trim() !== '' && !emailBad;
  const submit = () => {
    if (!ok) return;
    onSubmit(name, relation, person ? { email: email.trim() || undefined, phone: phone.trim() || undefined } : {});
  };
  const inputStyle = [styles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.background }];
  return (
    <View style={{ gap: space.md }}>
      <T variant="label">{t('family.name')}</T>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder={t('family.namePlaceholder')}
        placeholderTextColor={theme.textMuted}
        autoFocus={!initial}
        onSubmitEditing={submit}
        style={inputStyle}
      />
      <T variant="label">{t('family.relation')}</T>
      <View style={styles.chips}>
        {RELATIONS.map((r) => (
          <Chip
            key={r.id}
            label={relationLabel(r.id)}
            icon={r.icon as IconName}
            selected={relation === r.id}
            onPress={() => setRelation(r.id)}
          />
        ))}
      </View>
      {person ? (
        <>
          <T variant="label">{t('family.contact')}</T>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder={t('family.emailPlaceholder')}
            placeholderTextColor={theme.textMuted}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            style={[inputStyle, emailBad && { borderColor: theme.danger }]}
          />
          <TextInput
            value={phone}
            onChangeText={setPhone}
            placeholder={t('family.phonePlaceholder')}
            placeholderTextColor={theme.textMuted}
            keyboardType="phone-pad"
            autoComplete="tel"
            style={inputStyle}
          />
          <T variant="small" style={{ lineHeight: 18 }}>
            {t('family.contactNote')}
          </T>
        </>
      ) : null}
      <View style={{ flexDirection: 'row', gap: space.sm }}>
        {onCancel ? <Button label={t('form.cancel')} variant="ghost" onPress={onCancel} style={{ flex: 1 }} /> : null}
        <Button
          label={submitLabel}
          icon="checkmark"
          onPress={submit}
          style={{ flex: 2, opacity: ok ? 1 : 0.5 }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, borderRadius: radius.lg, borderWidth: 1 },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: radius.pill },
  input: { borderWidth: 1, borderRadius: radius.md, paddingHorizontal: space.lg, paddingVertical: 12, fontSize: 16 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
});
