import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Button, Card, Chip, Field, IconButton, Screen, Section, Txt } from '@/components/ui';
import { useQuery } from '@/db/events';
import { addJournal, deleteJournal, listJournal } from '@/db/repo';
import { useAddictions } from '@/hooks';
import { TRIGGERS, t, tList, tTrigger } from '@/i18n';
import { confirmDestructive } from '@/lib/confirm';
import { formatDateTime } from '@/lib/format';
import { C, HUE, accent, alpha, radius } from '@/theme';

// Du plus difficile au meilleur.
const MOOD_COLORS = [HUE.coral, HUE.amber, HUE.slate, HUE.green, HUE.teal];

function cravingColor(n: number) {
  if (n <= 3) return HUE.green;
  if (n <= 6) return HUE.amber;
  return HUE.coral;
}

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

  // Le message de confirmation disparaît tout seul après 3 secondes.
  useEffect(() => {
    if (!saved) return;
    const id = setTimeout(() => setSaved(false), 3000);
    return () => clearTimeout(id);
  }, [saved]);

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
      <Txt variant="title">{t('journal.title')}</Txt>

      {saved && (
        <Card tint={C.primary} style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
          <Icon name="check" size={18} color={C.primary} />
          <Txt variant="bodyMed" color={C.primary} style={{ flex: 1 }}>
            {t('journal.saved')}
          </Txt>
        </Card>
      )}

      {addictions.length > 1 && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {addictions.map((a) => (
            <Chip
              key={a.id}
              label={a.name}
              color={accent(a.color)}
              selected={a.id === selectedAddiction}
              onPress={() => setAddictionId(a.id)}
            />
          ))}
        </View>
      )}

      <Card style={{ gap: 22 }}>
        <Section title={t('journal.mood')}>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {moods.map((label, i) => {
              const value = i + 1;
              const active = mood === value;
              const col = MOOD_COLORS[i];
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
                    minHeight: 72,
                    borderRadius: radius.sm,
                    borderWidth: 1,
                    borderColor: active ? col : C.border,
                    backgroundColor: active ? alpha(col, 0.16) : C.surface2,
                    alignItems: 'center',
                    // Aligné en haut : les chiffres restent sur la même ligne même si un libellé passe sur 2 lignes.
                    justifyContent: 'flex-start',
                    paddingTop: 12,
                    paddingBottom: 8,
                    paddingHorizontal: 4,
                    gap: 4,
                  }}>
                  <Txt variant="h2" color={active ? col : C.text}>
                    {value}
                  </Txt>
                  <Txt variant="caption" numberOfLines={2} color={active ? col : C.muted} style={{ fontSize: 10, textAlign: 'center' }}>
                    {label}
                  </Txt>
                </Pressable>
              );
            })}
          </View>
        </Section>

        <Section
          title={t('journal.craving')}
          right={
            <Txt variant="h2" color={craving > 0 ? cravingColor(craving) : C.muted}>
              {craving}/10
            </Txt>
          }>
          <View style={{ flexDirection: 'row', gap: 3 }}>
            {Array.from({ length: 11 }, (_, n) => {
              const on = craving > 0 && n <= craving && n > 0;
              return (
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
                    backgroundColor: on ? cravingColor(n) : C.surface2,
                    borderWidth: 1,
                    borderColor: n === craving ? C.text : on ? 'transparent' : C.border,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                  <Txt variant="caption" color={on ? C.onPrimary : C.muted}>
                    {n}
                  </Txt>
                </Pressable>
              );
            })}
          </View>
          <Txt variant="caption" color={C.muted}>
            {t('journal.cravingHint')}
          </Txt>
        </Section>

        <Section title={t('journal.triggers')}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {TRIGGERS.map((id) => (
              <Chip key={id} label={tTrigger(id)} selected={triggers.includes(id)} onPress={() => toggleTrigger(id)} color={C.relapse} />
            ))}
          </View>
        </Section>

        <Field
          label={t('journal.note')}
          placeholder={t('journal.notePlaceholder')}
          value={note}
          onChangeText={setNote}
          multiline
          style={{ minHeight: 84, paddingTop: 14, textAlignVertical: 'top' }}
        />
        <Button title={t('journal.save')} icon="check" onPress={save} disabled={mood === undefined} />
      </Card>

      <Section title={t('journal.recent')}>
        {entries.length === 0 ? (
          <Txt>{t('journal.empty')}</Txt>
        ) : (
          entries.slice(0, 20).map((e) => {
            const col = MOOD_COLORS[e.mood - 1];
            return (
              <Card key={e.id} style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 14,
                    backgroundColor: alpha(col, 0.16),
                    borderWidth: 1,
                    borderColor: alpha(col, 0.4),
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                  <Txt variant="h2" color={col}>
                    {e.mood}
                  </Txt>
                </View>
                <View style={{ flex: 1, gap: 3 }}>
                  <Txt variant="caption" color={C.muted}>
                    {formatDateTime(e.createdAt)}
                  </Txt>
                  <Txt variant="bodyMed" color={C.text}>
                    {moods[e.mood - 1]} · {t('stats.craving')} {e.craving}/10
                  </Txt>
                  {e.triggers.length > 0 && (
                    <Txt variant="caption" color={C.relapse}>
                      {e.triggers.map(tTrigger).join(' · ')}
                    </Txt>
                  )}
                  {e.note ? <Txt style={{ fontSize: 14 }}>{e.note}</Txt> : null}
                </View>
                <IconButton
                  icon="trash"
                  label={t('common.delete')}
                  color={C.muted}
                  bg="transparent"
                  onPress={() => confirmDestructive(t('journal.deleteTitle'), '', () => deleteJournal(db, e.id))}
                />
              </Card>
            );
          })
        )}
      </Section>
    </Screen>
  );
}
