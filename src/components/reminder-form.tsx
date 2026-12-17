import { useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { t } from '@/i18n';
import { CATEGORIES, getCategory } from '@/lib/categories';
import { addDays, addMonths, addYears, formatDay } from '@/lib/dates';
import { alertLabel, repeatLabel, sameRepeat } from '@/lib/format';
import type { CategoryId, Reminder, ReminderDraft, RepeatRule } from '@/lib/types';
import { radius, space, useTheme } from '@/theme';
import { MonthGrid, monthOf, type MonthRef } from './month-grid';
import { Button, Card, Chip, Section, T, notify } from './ui';

const REPEAT_OPTIONS: RepeatRule[] = [
  { kind: 'none' },
  { kind: 'days', every: 1 },
  { kind: 'days', every: 3 },
  { kind: 'days', every: 7 },
  { kind: 'days', every: 14 },
  { kind: 'days', every: 28 },
  { kind: 'days', every: 84 },
  { kind: 'months', every: 1 },
  { kind: 'months', every: 3 },
  { kind: 'months', every: 6 },
  { kind: 'months', every: 11 },
  { kind: 'years', every: 1 },
];

const ALERT_OPTIONS = [0, 1, 3, 7, 15, 30, 60];

function Input(props: TextInputProps) {
  const theme = useTheme();
  return (
    <TextInput
      placeholderTextColor={theme.textMuted}
      {...props}
      style={[
        styles.input,
        { backgroundColor: theme.surface, borderColor: theme.border, color: theme.text },
        props.multiline && { minHeight: 80, textAlignVertical: 'top' },
        props.style,
      ]}
    />
  );
}

export function ReminderForm({
  initial,
  initialCategory,
  initialDate,
  initialPerson,
  today,
  knownPeople,
  onSubmit,
}: {
  initial?: Reminder;
  initialCategory?: CategoryId;
  initialDate?: string;
  initialPerson?: string;
  today: string;
  /** Family members first, then other names used before. The first one is the default. */
  knownPeople: string[];
  onSubmit: (draft: ReminderDraft) => void;
}) {
  const theme = useTheme();
  const startCat = getCategory(initial?.category ?? initialCategory ?? 'insurance');
  const startDate = initial?.dueDate ?? initialDate ?? addMonths(today, 1);

  const [category, setCategory] = useState<CategoryId>(startCat.id);
  const [title, setTitle] = useState(initial?.title ?? '');
  const [dueDate, setDueDate] = useState(startDate);
  const [month, setMonth] = useState<MonthRef>(monthOf(startDate));
  const [repeat, setRepeat] = useState<RepeatRule>(initial?.repeat ?? startCat.repeat);
  const [alertDays, setAlertDays] = useState<number[]>(initial?.alertDays ?? startCat.alertDays);
  const [person, setPerson] = useState(initial?.person ?? initialPerson ?? knownPeople[0] ?? 'Me');
  const [amount, setAmount] = useState(initial?.amount ? String(initial.amount) : '');
  const [provider, setProvider] = useState(initial?.provider ?? '');
  const [notes, setNotes] = useState(initial?.notes ?? '');
  // Category defaults apply until the user picks repeat/alerts themselves.
  const [touched, setTouched] = useState(!!initial);

  const cat = getCategory(category);
  const repeatOptions = REPEAT_OPTIONS.some((o) => sameRepeat(o, repeat)) ? REPEAT_OPTIONS : [...REPEAT_OPTIONS, repeat];
  const people = (knownPeople.length ? knownPeople : ['Me']).slice(0, 12);

  const pickCategory = (id: CategoryId) => {
    setCategory(id);
    if (!touched) {
      const c = getCategory(id);
      setRepeat(c.repeat);
      setAlertDays(c.alertDays);
    }
  };

  const pickDate = (d: string) => {
    setDueDate(d);
    setMonth(monthOf(d));
  };

  const toggleAlert = (n: number) => {
    setTouched(true);
    setAlertDays((prev) => (prev.includes(n) ? prev.filter((x) => x !== n) : [...prev, n].sort((a, b) => b - a)));
  };

  const submit = () => {
    if (!title.trim()) {
      notify(t('form.errorTitle'));
      return;
    }
    const parsed = Number(amount.replace(/[^0-9.]/g, ''));
    onSubmit({
      title: title.trim(),
      category,
      person: person.trim() || 'Me',
      dueDate,
      repeat,
      alertDays,
      amount: amount && Number.isFinite(parsed) && parsed > 0 ? parsed : undefined,
      provider: provider.trim() || undefined,
      notes: notes.trim() || undefined,
      status: initial?.status,
    });
  };

  return (
    <View style={{ gap: space.sm }}>
      <Section title={t('form.category')}>
        <View style={styles.wrap}>
          {CATEGORIES.map((c) => (
            <Chip
              key={c.id}
              label={t(c.label)}
              icon={c.icon}
              color={c.color}
              selected={category === c.id}
              onPress={() => pickCategory(c.id)}
            />
          ))}
        </View>
      </Section>

      <Section title={t('form.title')}>
        <Input value={title} onChangeText={setTitle} placeholder={t('form.titlePlaceholder')} returnKeyType="done" />
        {cat.examples.length ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm }}>
            {cat.examples.map((ex) => (
              <Chip key={ex} label={ex} selected={title === ex} color={cat.color} onPress={() => setTitle(ex)} />
            ))}
          </ScrollView>
        ) : null}
      </Section>

      <Section title={t('form.dueDate')}>
        <Card style={{ gap: space.md, paddingHorizontal: space.sm }}>
          <T variant="heading" style={{ textAlign: 'center', color: theme.primary }}>
            {formatDay(dueDate, true)}
          </T>
          <View style={[styles.wrap, { justifyContent: 'center' }]}>
            <Chip label={t('preset.week')} onPress={() => pickDate(addDays(today, 7))} />
            <Chip label={t('preset.month')} onPress={() => pickDate(addMonths(today, 1))} />
            <Chip label={t('preset.3months')} onPress={() => pickDate(addMonths(today, 3))} />
            <Chip label={t('preset.6months')} onPress={() => pickDate(addMonths(today, 6))} />
            <Chip label={t('preset.year')} onPress={() => pickDate(addYears(today, 1))} />
          </View>
          <MonthGrid month={month} onMonthChange={setMonth} selected={dueDate} onSelect={pickDate} today={today} showYearJump />
        </Card>
      </Section>

      <Section title={t('form.repeat')}>
        <View style={styles.wrap}>
          {repeatOptions.map((o) => (
            <Chip
              key={repeatLabel(o)}
              label={repeatLabel(o)}
              selected={sameRepeat(o, repeat)}
              onPress={() => {
                setTouched(true);
                setRepeat(o);
              }}
            />
          ))}
        </View>
      </Section>

      <Section title={t('form.alerts')}>
        <View style={styles.wrap}>
          {ALERT_OPTIONS.map((n) => (
            <Chip key={n} label={alertLabel(n)} selected={alertDays.includes(n)} onPress={() => toggleAlert(n)} />
          ))}
        </View>
      </Section>

      <Section title={t('form.person')}>
        <Input value={person} onChangeText={setPerson} placeholder={t('form.personPlaceholder')} />
        <View style={styles.wrap}>
          {people.map((p) => (
            <Chip key={p} label={p} selected={person === p} onPress={() => setPerson(p)} />
          ))}
        </View>
      </Section>

      <Section title={t('form.optional')}>
        <T variant="small">{t('form.amount')}</T>
        <Input value={amount} onChangeText={setAmount} keyboardType="numeric" placeholder="0" />
        <T variant="small">{t('form.provider')}</T>
        <Input value={provider} onChangeText={setProvider} placeholder={t('form.providerPlaceholder')} />
        <T variant="small">{t('form.notes')}</T>
        <Input value={notes} onChangeText={setNotes} placeholder={t('form.notesPlaceholder')} multiline />
      </Section>

      <Button label={t('form.save')} icon="checkmark" onPress={submit} style={{ marginTop: space.xl }} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  input: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: space.lg,
    paddingVertical: 12,
    fontSize: 16,
  },
});
