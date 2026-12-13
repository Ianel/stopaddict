import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';

import { DateTimeField } from '@/components/DateTimeField';
import { Icon } from '@/components/Icon';
import { Button, Card, Chip, Field, Screen, Section, Txt } from '@/components/ui';
import {
  createAddiction,
  deleteAddiction,
  getAddiction,
  listStreaks,
  updateAddiction,
  type AddictionKind,
} from '@/db/repo';
import { useSettings } from '@/hooks';
import { t } from '@/i18n';
import { confirmDestructive } from '@/lib/confirm';
import { ADDICTION_COLORS, C, KIND_DEFAULTS, KINDS, accent, alpha } from '@/theme';

const parseNum = (s: string) => {
  const n = Number(s.replace(',', '.').replace(/\s/g, ''));
  return Number.isFinite(n) && n > 0 ? n : 0;
};

export default function AddictionForm() {
  const db = useSQLiteContext();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editId = id ? Number(id) : undefined;
  const { currency } = useSettings();

  const [kind, setKind] = useState<AddictionKind>('tobacco');
  const [name, setName] = useState(t('kinds.tobacco'));
  const [nameTouched, setNameTouched] = useState(false);
  const [color, setColor] = useState(KIND_DEFAULTS.tobacco.color);
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [dailyCost, setDailyCost] = useState('');
  const [unitsPerDay, setUnitsPerDay] = useState('');
  const [unitLabel, setUnitLabel] = useState(KIND_DEFAULTS.tobacco.unitLabel);
  const [minutesPerDay, setMinutesPerDay] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!editId) return;
    (async () => {
      const a = await getAddiction(db, editId);
      if (!a) return;
      const current = (await listStreaks(db, editId)).find((s) => s.endedAt === null);
      setKind(a.kind);
      setName(a.name);
      setNameTouched(true);
      setColor(accent(a.color));
      setDailyCost(a.dailyCost ? String(a.dailyCost) : '');
      setUnitsPerDay(a.unitsPerDay ? String(a.unitsPerDay) : '');
      setUnitLabel(a.unitLabel);
      setMinutesPerDay(a.minutesPerDay ? String(a.minutesPerDay) : '');
      if (current) setStartedAt(current.startedAt);
    })();
  }, [db, editId]);

  const chooseKind = (k: AddictionKind) => {
    setKind(k);
    setColor(KIND_DEFAULTS[k].color);
    setUnitLabel(KIND_DEFAULTS[k].unitLabel);
    if (!nameTouched) setName(t(`kinds.${k}`));
  };

  const save = async () => {
    if (!name.trim()) return setError(t('form.nameRequired'));
    if (startedAt > Date.now() + 60_000) return setError(t('form.futureDate'));
    const input = {
      name: name.trim(),
      kind,
      color,
      dailyCost: parseNum(dailyCost),
      unitsPerDay: parseNum(unitsPerDay),
      unitLabel: unitLabel.trim(),
      minutesPerDay: parseNum(minutesPerDay),
      startedAt: Math.min(startedAt, Date.now()),
    };
    if (editId) await updateAddiction(db, editId, input);
    else await createAddiction(db, input);
    router.back();
  };

  const remove = () =>
    editId &&
    confirmDestructive(t('form.deleteTitle'), t('form.deleteText'), async () => {
      await deleteAddiction(db, editId);
      router.dismissTo('/');
    });

  return (
    <Screen edges={['bottom']}>
      <Stack.Screen options={{ title: editId ? t('form.editTitle') : t('form.newTitle') }} />

      <Section title={t('form.type')}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {KINDS.map((k) => (
            <Chip
              key={k}
              label={t(`kinds.${k}`)}
              selected={kind === k}
              color={color}
              onPress={() => chooseKind(k)}
              icon={<Icon name={k} size={16} color={kind === k ? C.white : C.muted} />}
            />
          ))}
        </View>
      </Section>

      <Card style={{ gap: 18 }}>
        <Field
          label={t('form.name')}
          placeholder={t('form.namePlaceholder')}
          value={name}
          onChangeText={(v) => {
            setName(v);
            setNameTouched(true);
            setError('');
          }}
        />

        <DateTimeField label={t('form.start')} help={t('form.startHelp')} value={startedAt} onChange={setStartedAt} />

        <View style={{ gap: 8 }}>
          <Txt variant="label" color={C.textSoft}>{t('form.color')}</Txt>
          <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
            {ADDICTION_COLORS.map((c) => (
              <Pressable
                key={c}
                accessibilityRole="radio"
                accessibilityState={{ selected: c === color }}
                accessibilityLabel={c}
                onPress={() => setColor(c)}
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 22,
                  backgroundColor: c === color ? c : alpha(c, 0.35),
                  borderWidth: 2,
                  borderColor: c === color ? C.text : alpha(c, 0.6),
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                {c === color && <Icon name="check" size={20} color={C.onPrimary} />}
              </Pressable>
            ))}
          </View>
        </View>
      </Card>

      <Card style={{ gap: 18 }}>
        <Txt variant="caption" color={C.muted}>{t('form.optional')}</Txt>
        <Field
          label={t('form.dailyCost', { currency })}
          keyboardType="decimal-pad"
          value={dailyCost}
          onChangeText={setDailyCost}
          placeholder="0"
        />
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ flex: 1 }}>
            <Field label={t('form.unitsPerDay')} keyboardType="decimal-pad" value={unitsPerDay} onChangeText={setUnitsPerDay} placeholder="0" />
          </View>
          <View style={{ flex: 1 }}>
            <Field label={t('form.unitLabel')} value={unitLabel} onChangeText={setUnitLabel} placeholder={t('form.unitPlaceholder')} />
          </View>
        </View>
        <Field
          label={t('form.minutesPerDay')}
          keyboardType="number-pad"
          value={minutesPerDay}
          onChangeText={setMinutesPerDay}
          placeholder="0"
        />
      </Card>

      {error ? <Txt variant="bodyMed" color={C.sos}>{error}</Txt> : null}
      <Button title={t('common.save')} onPress={save} />
      {editId ? <Button title={t('common.delete')} variant="danger" icon="trash" onPress={remove} /> : null}
    </Screen>
  );
}
