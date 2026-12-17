import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { FamilyShareCard } from '@/components/family-share-card';
import { MemberCard, MemberForm } from '@/components/family-ui';
import { Button, Card, Chip, Screen, Section, T, notify } from '@/components/ui';
import { t } from '@/i18n';
import { unlistedPeople } from '@/lib/family';
import { useFamily } from '@/state/family-context';
import { useReminders } from '@/state/reminders-context';
import { space, useTheme } from '@/theme';

export default function FamilyScreen() {
  const theme = useTheme();
  const { members, add, addMany, find } = useFamily();
  const { reminders, today } = useReminders();
  const [adding, setAdding] = useState(false);
  const unlisted = unlistedPeople(members, reminders);

  return (
    <Screen>
      <View style={{ paddingTop: space.lg, gap: 4 }}>
        <T variant="title">{t('family.title')}</T>
        <T variant="muted">{t('family.subtitle')}</T>
      </View>

      <View style={{ marginTop: space.lg }}>
        <FamilyShareCard />
      </View>

      <Section title={`${t('family.title')} · ${members.length}`}>
        {members.length === 0 && !adding ? (
          <Card style={{ gap: space.md, backgroundColor: theme.hero }}>
            <T>{t('family.empty')}</T>
          </Card>
        ) : null}
        {members.map((m) => (
          <MemberCard key={m.id} member={m} reminders={reminders} today={today} />
        ))}
        {adding ? (
          <Card>
            <MemberForm
              submitLabel={t('family.save')}
              onCancel={() => setAdding(false)}
              onSubmit={(name, relation, contact) => {
                if (find(name)) {
                  notify(t('family.duplicate', { name: name.trim() }));
                  return;
                }
                add(name, relation, contact);
                setAdding(false);
              }}
            />
          </Card>
        ) : (
          <Button label={t('family.add')} icon="person-add" variant="secondary" onPress={() => setAdding(true)} />
        )}
      </Section>

      {unlisted.length ? (
        <Section
          title={t('family.fromReminders')}
          right={
            unlisted.length > 1 ? (
              <T variant="small" style={{ color: theme.primary, fontWeight: '700' }} onPress={() => addMany(unlisted)}>
                + All
              </T>
            ) : null
          }>
          <T variant="small">{t('family.fromRemindersBody')}</T>
          <View style={styles.chips}>
            {unlisted.map((name) => (
              <Chip key={name} label={name} icon="add" onPress={() => add(name)} />
            ))}
          </View>
        </Section>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
});
