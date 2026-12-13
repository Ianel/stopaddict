import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Body, Button, Card, H1, IconButton, Label, Screen, Section } from '@/components/ui';
import { useQuery } from '@/db/events';
import { getAddiction, listStreaks } from '@/db/repo';
import { useNow, useSettings } from '@/hooks';
import { t, type TKey } from '@/i18n';
import { formatDate, formatDateTime, formatDuration, formatMoney } from '@/lib/format';
import { MILESTONES, savings, streakDuration, streakStats } from '@/lib/time';
import { C } from '@/theme';

export default function AddictionDetails() {
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const now = useNow(30_000);
  const { currency } = useSettings();
  const addiction = useQuery((db) => getAddiction(db, id), [id]).data;
  const streaks = useQuery((db) => listStreaks(db, id), [id]).data ?? [];

  if (!addiction) return null;
  const current = streaks.find((s) => s.endedAt === null);
  const elapsed = current ? now - current.startedAt : 0;
  const stats = streakStats(streaks, now);

  return (
    <Screen edges={['bottom']}>
      <Stack.Screen
        options={{
          title: addiction.name,
          headerRight: () => (
            <IconButton
              icon="edit"
              label={t('common.edit')}
              bg="transparent"
              color={C.primary}
              onPress={() => router.push({ pathname: '/addiction/form', params: { id } })}
            />
          ),
        }}
      />

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: addiction.color, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={addiction.kind} color={C.white} />
        </View>
        <View>
          <H1>{formatDuration(elapsed)}</H1>
          {current && <Label>{t('details.since', { start: formatDateTime(current.startedAt) })}</Label>}
        </View>
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Tile label={t('details.record')} value={formatDuration(stats.recordMs)} />
        <Tile label={t('details.average')} value={formatDuration(stats.averageMs)} />
        <Tile label={t('details.attempts')} value={String(stats.count)} />
        {addiction.dailyCost > 0 && (
          <Tile label={t('details.totalSaved')} value={formatMoney(savings(stats.totalMs, addiction.dailyCost), currency)} />
        )}
        {addiction.minutesPerDay > 0 && (
          <Tile label={t('details.totalTime')} value={formatDuration(savings(stats.totalMs, addiction.minutesPerDay) * 60_000)} />
        )}
      </View>

      <Section title={t('details.milestones')}>
        <Card style={{ gap: 12 }}>
          {MILESTONES.map((m) => {
            const done = elapsed >= m.ms;
            return (
              <View key={m.key} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 16,
                    backgroundColor: done ? addiction.color : C.track,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                  <Icon name={done ? 'award' : 'timer'} size={16} color={done ? C.white : C.muted} />
                </View>
                <Text style={{ flex: 1, fontSize: 15, color: done ? C.text : C.muted, fontWeight: done ? '600' : '400' }}>
                  {t(`milestones.${m.key}` as TKey)}
                </Text>
                {current && <Label>{formatDate(current.startedAt + m.ms)}</Label>}
              </View>
            );
          })}
        </Card>
      </Section>

      <Button
        title={t('home.relapse')}
        variant="secondary"
        icon="refresh"
        onPress={() => router.push({ pathname: '/relapse', params: { id } })}
      />

      <Section title={t('details.history')}>
        {[...streaks].reverse().map((s) => (
          <Card key={s.id} style={{ gap: 4 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 16, fontWeight: '700', color: C.text }}>{formatDuration(streakDuration(s, now))}</Text>
              {s.endedAt === null && <Text style={{ color: addiction.color, fontWeight: '600' }}>{t('details.ongoing')}</Text>}
            </View>
            <Label>
              {s.endedAt === null
                ? t('details.since', { start: formatDate(s.startedAt) })
                : t('details.from', { start: formatDate(s.startedAt), end: formatDate(s.endedAt) })}
            </Label>
            {s.relapseNote ? <Body style={{ fontSize: 14 }}>« {s.relapseNote} »</Body> : null}
          </Card>
        ))}
      </Section>
    </Screen>
  );
}

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <Card style={{ flexBasis: '47%', flexGrow: 1 }}>
      <Label>{label}</Label>
      <Text style={{ fontSize: 18, fontWeight: '700', color: C.text, marginTop: 4 }}>{value}</Text>
    </Card>
  );
}
