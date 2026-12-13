import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Body, Button, Card, Chip, Field, H1, IconButton, Label, Screen, Section, styles } from '@/components/ui';
import { useQuery } from '@/db/events';
import { addJournal, deleteJournal, listJournal } from '@/db/repo';
import { useAddictions } from '@/hooks';
import { TRIGGERS, t, tList, tTrigger } from '@/i18n';
import { confirmDestructive } from '@/lib/confirm';
import { formatDateTime } from '@/lib/format';
import { C, radius } from '@/theme';

const MOOD_COLORS = ['#B4462A', '#C98A2E', '#8A948F', '#3F7D3A', '#1F5C55'];

export default function JournalScreen() {
  const db = useSQLiteContext();
  const addictions = useAddictions() ?? [];
  const entries = useQuery((d) => listJournal(d), []).data ?? [];

  const [mood, setMood] = useState<number>();
  const [craving, setCraving] = useState(0);
  const [triggers, setTriggers] = useState<string[]>([]);
  const [addictionId, setAddictionId] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const [saved, setSaved] = useState(false);

  const toggleTrigger = (id: string) =>
    setTriggers((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));

  const save = async () => {
    if (mood === undefined) return;
    await addJournal(db, { mood, craving, triggers, note, addictionId: addictionId ?? addictions[0]?.id ?? null });
    setMood(undefined);
    setCraving(0);
    setTriggers([]);
    setNote('');
    setSaved(true);
  };

  const moods = tList('journal.moods');
  const selectedAddiction = addictionId ?? addictions[0]?.id;

  return (
    <Screen>
      <H1>{t('journal.title')}</H1>

      {saved && (
        <Card style={{ backgroundColor: C.primarySoft }}>
          <Body style={{ color: C.primary }}>{t('journal.saved')}</Body>
        </Card>
      )}

      {addictions.length > 1 && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {addictions.map((a) => (
            <Chip key={a.id} label={a.name} color={a.color} selected={a.id === selectedAddiction} onPress={() => setAddictionId(a.id)} />
          ))}
        </View>
      )}

      <Section title={t('journal.mood')}>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {moods.map((label, i) => {
            const value = i + 1;
            const active = mood === value;
            return (
              <Pressable
                key={label}
                accessibilityRole="radio"
                accessibilityState={{ selected: active }}
                accessibilityLabel={label}
                onPress={() => {
                  setMood(value);
                  setSaved(false);
                }}
                style={{
                  flex: 1,
                  minHeight: 64,
                  borderRadius: radius.md,
                  borderWidth: 1,
                  borderColor: active ? MOOD_COLORS[i] : C.border,
                  backgroundColor: active ? MOOD_COLORS[i] : C.card,
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: 4,
                  gap: 4,
                }}>
                <Text style={{ fontSize: 18, fontWeight: '700', color: active ? C.white : C.text }}>{value}</Text>
                <Text numberOfLines={2} style={{ fontSize: 11, textAlign: 'center', color: active ? C.white : C.muted }}>
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Section>

      <Section title={t('journal.craving')} right={<Text style={{ fontSize: 22, fontWeight: '700', color: C.text }}>{craving}</Text>}>
        <View style={{ flexDirection: 'row', gap: 4 }}>
          {Array.from({ length: 11 }, (_, n) => (
            <Pressable
              key={n}
              accessibilityRole="radio"
              accessibilityState={{ selected: n === craving }}
              accessibilityLabel={`${t('journal.craving')} ${n}`}
              onPress={() => setCraving(n)}
              style={{
                flex: 1,
                height: 44,
                borderRadius: 8,
                backgroundColor: n <= craving && craving > 0 ? cravingColor(n) : C.card,
                borderWidth: n === craving ? 2 : 1,
                borderColor: n === craving ? C.text : C.border,
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <Text style={{ fontSize: 12, color: n <= craving && craving > 0 ? C.white : C.muted }}>{n}</Text>
            </Pressable>
          ))}
        </View>
        <Label>{t('journal.cravingHint')}</Label>
      </Section>

      <Section title={t('journal.triggers')}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {TRIGGERS.map((id) => (
            <Chip key={id} label={tTrigger(id)} selected={triggers.includes(id)} onPress={() => toggleTrigger(id)} />
          ))}
        </View>
      </Section>

      <Field
        label={t('journal.note')}
        placeholder={t('journal.notePlaceholder')}
        value={note}
        onChangeText={setNote}
        multiline
        style={{ minHeight: 80, paddingTop: 12, textAlignVertical: 'top' }}
      />
      <Button title={t('journal.save')} onPress={save} disabled={mood === undefined} />

      <Section title={t('journal.recent')}>
        {entries.length === 0 ? (
          <Body>{t('journal.empty')}</Body>
        ) : (
          entries.slice(0, 20).map((e) => (
            <Card key={e.id} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
              <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: MOOD_COLORS[e.mood - 1], alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: C.white, fontWeight: '700' }}>{e.mood}</Text>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Label>{formatDateTime(e.createdAt)}</Label>
                <Text style={styles.fieldLabel}>
                  {moods[e.mood - 1]} · {t('stats.craving')} {e.craving}/10
                </Text>
                {e.triggers.length > 0 && <Label>{e.triggers.map(tTrigger).join(', ')}</Label>}
                {e.note ? <Body style={{ fontSize: 14 }}>{e.note}</Body> : null}
              </View>
              <IconButton
                icon="trash"
                label={t('common.delete')}
                color={C.muted}
                onPress={() => confirmDestructive(t('journal.deleteTitle'), '', () => deleteJournal(db, e.id))}
              />
            </Card>
          ))
        )}
      </Section>
    </Screen>
  );
}

function cravingColor(n: number) {
  if (n <= 3) return '#3F7D3A';
  if (n <= 6) return '#B07A1F';
  return '#B4462A';
}
