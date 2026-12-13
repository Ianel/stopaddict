import { router, Stack, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { Icon, type IconName } from '@/components/Icon';
import { Button, Card, IconBadge, IconButton, Screen, Section, Txt } from '@/components/ui';
import { useQuery } from '@/db/events';
import { getAddiction, listStreaks } from '@/db/repo';
import { useNow, useSettings } from '@/hooks';
import { t, type TKey } from '@/i18n';
import { formatDate, formatDateTime, formatDuration, formatMoney } from '@/lib/format';
import { MILESTONES, savings, streakDuration, streakStats } from '@/lib/time';
import { C, HUE, accent, alpha } from '@/theme';

export default function AddictionDetails() {
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const now = useNow(30_000);
  const { currency } = useSettings();
  const addiction = useQuery((db) => getAddiction(db, id), [id]).data;
  const streaks = useQuery((db) => listStreaks(db, id), [id]).data ?? [];

  if (!addiction) return null;
  const color = accent(addiction.color);
  const current = streaks.find((s) => s.endedAt === null);
  const elapsed = current ? now - current.startedAt : 0;
  const stats = streakStats(streaks, now);

  return (
    <Screen edges={['bottom']} glow={[alpha(color, 0.16), alpha(C.bg, 0)]}>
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

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <IconBadge icon={addiction.kind} color={color} size={56} />
        <View style={{ flex: 1, gap: 2 }}>
          <Txt variant="title">{formatDuration(elapsed)}</Txt>
          {current && <Txt variant="label">{t('details.since', { start: formatDateTime(current.startedAt) })}</Txt>}
        </View>
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        <Tile icon="award" color={C.relapse} label={t('details.record')} value={formatDuration(stats.recordMs)} />
        <Tile icon="chart" color={HUE.teal} label={t('details.average')} value={formatDuration(stats.averageMs)} />
        <Tile icon="refresh" color={HUE.violet} label={t('details.attempts')} value={String(stats.count)} />
        {addiction.dailyCost > 0 && (
          <Tile
            icon="check"
            color={C.primary}
            label={t('details.totalSaved')}
            value={formatMoney(savings(stats.totalMs, addiction.dailyCost), currency, true)}
          />
        )}
        {addiction.minutesPerDay > 0 && (
          <Tile
            icon="timer"
            color={color}
            label={t('details.totalTime')}
            value={formatDuration(savings(stats.totalMs, addiction.minutesPerDay) * 60_000)}
          />
        )}
      </View>

      <Section title={t('details.milestones')}>
        <Card style={{ gap: 0, paddingVertical: 6 }}>
          {MILESTONES.map((m, i) => {
            const done = elapsed >= m.ms;
            return (
              <View
                key={m.key}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 14,
                  paddingVertical: 10,
                  borderTopWidth: i ? 1 : 0,
                  borderTopColor: C.border,
                }}>
                <View
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 17,
                    backgroundColor: done ? alpha(color, 0.18) : C.surface2,
                    borderWidth: 1,
                    borderColor: done ? color : C.border,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                  <Icon name={done ? 'award' : 'timer'} size={16} color={done ? color : C.muted} />
                </View>
                <Txt variant={done ? 'bodyMed' : 'body'} color={done ? C.text : C.muted} style={{ flex: 1 }}>
                  {t(`milestones.${m.key}` as TKey)}
                </Txt>
                {current && (
                  <Txt variant="caption" color={done ? color : C.muted}>
                    {formatDate(current.startedAt + m.ms)}
                  </Txt>
                )}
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
        {[...streaks].reverse().map((s) => {
          const ongoing = s.endedAt === null;
          return (
            <Card key={s.id} tint={ongoing ? color : undefined} style={{ gap: 4 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Txt variant="h3">{formatDuration(streakDuration(s, now))}</Txt>
                {ongoing && (
                  <Txt variant="overline" color={color}>
                    {t('details.ongoing')}
                  </Txt>
                )}
              </View>
              <Txt variant="caption" color={C.muted}>
                {ongoing
                  ? t('details.since', { start: formatDate(s.startedAt) })
                  : t('details.from', { start: formatDate(s.startedAt), end: formatDate(s.endedAt ?? s.startedAt) })}
              </Txt>
              {s.relapseNote ? <Txt style={{ fontSize: 14, fontStyle: 'italic' }}>« {s.relapseNote} »</Txt> : null}
            </Card>
          );
        })}
      </Section>
    </Screen>
  );
}

function Tile({ label, value, icon, color }: { label: string; value: string; icon: IconName; color: string }) {
  return (
    <Card style={{ flexBasis: '46%', flexGrow: 1, gap: 12 }}>
      <IconBadge icon={icon} color={color} size={34} />
      <View style={{ gap: 2 }}>
        <Txt variant="caption" color={C.muted}>
          {label}
        </Txt>
        <Txt variant="stat">{value}</Txt>
      </View>
    </Card>
  );
}
