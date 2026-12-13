import { useState } from 'react';
import { Text, View } from 'react-native';

import { Body, Card, Chip, H1, Label, Screen, Section } from '@/components/ui';
import { useQuery } from '@/db/events';
import { listJournal, listStreaks } from '@/db/repo';
import { useAddictions, useNow } from '@/hooks';
import { t, tList, tTrigger } from '@/i18n';
import { cravingByHour, dailyAverages, triggerCounts } from '@/lib/analysis';
import { formatDuration } from '@/lib/format';
import { DAY, addDays, dayStatus, startOfDay, streakStats, type DayStatus } from '@/lib/time';
import { C } from '@/theme';

export default function StatsScreen() {
  const now = useNow(60_000);
  const addictions = useAddictions() ?? [];
  const [selectedId, setSelectedId] = useState<number>();
  const selected = addictions.find((a) => a.id === selectedId) ?? addictions[0];
  const streaks = useQuery((db) => (selected ? listStreaks(db, selected.id) : Promise.resolve([])), [selected?.id]).data ?? [];
  const journalAll = useQuery((db) => listJournal(db, now - 60 * DAY), [Math.floor(now / DAY)]).data ?? [];
  const journal = selected ? journalAll.filter((e) => e.addictionId === null || e.addictionId === selected.id) : journalAll;

  const stats = streakStats(streaks, now);
  const current = streaks.find((s) => s.endedAt === null);

  return (
    <Screen>
      <H1>{t('stats.title')}</H1>

      {addictions.length > 1 && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {addictions.map((a) => (
            <Chip key={a.id} label={a.name} color={a.color} selected={a.id === selected?.id} onPress={() => setSelectedId(a.id)} />
          ))}
        </View>
      )}

      {selected && (
        <>
          <Section title={t('stats.streaks')}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              <Tile label={t('details.current')} value={formatDuration(current ? now - current.startedAt : 0)} />
              <Tile label={t('details.record')} value={formatDuration(stats.recordMs)} />
              <Tile label={t('details.average')} value={formatDuration(stats.averageMs)} />
              <Tile label={t('details.attempts')} value={String(stats.count)} />
            </View>
          </Section>

          <Section title={t('stats.calendar')}>
            <Card>
              <Calendar streaks={streaks} now={now} color={selected.color} />
            </Card>
          </Section>
        </>
      )}

      <Section title={t('stats.moodCraving')}>
        <Card>
          <MoodChart entries={journal} now={now} />
        </Card>
      </Section>

      <Section title={t('stats.triggers')}>
        <Card style={{ gap: 10 }}>
          <TriggerBars entries={journal} />
        </Card>
      </Section>

      <Section title={t('stats.hours')}>
        <Card style={{ gap: 10 }}>
          <HourBars entries={journal} />
        </Card>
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

const STATUS_BG: Record<DayStatus, string> = { clean: '', relapse: C.relapse, none: C.track, future: 'transparent' };

function Calendar({ streaks, now, color }: { streaks: Parameters<typeof dayStatus>[1]; now: number; color: string }) {
  const today = startOfDay(now);
  const mondayOffset = (new Date(today).getDay() + 6) % 7;
  const first = addDays(today, -mondayOffset - 28);
  const days = Array.from({ length: 35 }, (_, i) => addDays(first, i));
  const weekdays = tList('stats.weekdays');

  return (
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {weekdays.map((d, i) => (
          <Text key={i} style={{ flex: 1, textAlign: 'center', fontSize: 12, color: C.muted }}>
            {d}
          </Text>
        ))}
      </View>
      {[0, 1, 2, 3, 4].map((w) => (
        <View key={w} style={{ flexDirection: 'row', gap: 6 }}>
          {days.slice(w * 7, w * 7 + 7).map((d) => {
            const s = dayStatus(d, streaks, now);
            const bg = s === 'clean' ? color : STATUS_BG[s];
            const light = s === 'clean' || s === 'relapse';
            return (
              <View
                key={d}
                accessibilityLabel={`${new Date(d).getDate()} : ${s === 'clean' ? t('stats.legendClean') : s === 'relapse' ? t('stats.legendRelapse') : ''}`}
                style={{
                  flex: 1,
                  aspectRatio: 1,
                  borderRadius: 8,
                  backgroundColor: bg,
                  borderWidth: d === today ? 2 : 0,
                  borderColor: C.text,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                <Text style={{ fontSize: 12, color: light ? C.white : C.muted }}>{new Date(d).getDate()}</Text>
              </View>
            );
          })}
        </View>
      ))}
      <View style={{ flexDirection: 'row', gap: 16, marginTop: 4 }}>
        <Legend color={color} label={t('stats.legendClean')} />
        <Legend color={C.relapse} label={t('stats.legendRelapse')} />
      </View>
    </View>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: color }} />
      <Label>{label}</Label>
    </View>
  );
}

type Entries = Parameters<typeof dailyAverages>[0];

function MoodChart({ entries, now }: { entries: Entries; now: number }) {
  const data = dailyAverages(entries, 14, now);
  if (!data.some((d) => d.mood !== null)) return <Body>{t('stats.noData')}</Body>;
  const H = 110;
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 4, height: H }}>
        {data.map((d) => (
          <View key={d.day} style={{ flex: 1, flexDirection: 'row', alignItems: 'flex-end', gap: 1, height: H }}>
            <View style={{ flex: 1, height: d.mood ? (d.mood / 5) * H : 2, backgroundColor: d.mood ? C.primary : C.track, borderRadius: 3 }} />
            <View style={{ flex: 1, height: d.craving ? (d.craving / 10) * H : 2, backgroundColor: d.craving ? C.relapse : C.track, borderRadius: 3 }} />
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 16 }}>
        <Legend color={C.primary} label={`${t('stats.mood')} (1–5)`} />
        <Legend color={C.relapse} label={`${t('stats.craving')} (0–10)`} />
      </View>
    </View>
  );
}

function TriggerBars({ entries }: { entries: Entries }) {
  const counts = triggerCounts(entries).slice(0, 6);
  if (!counts.length) return <Body>{t('stats.noData')}</Body>;
  const max = counts[0].count;
  return counts.map((c) => (
    <View key={c.id} style={{ gap: 4 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ color: C.text, fontSize: 14 }}>{tTrigger(c.id)}</Text>
        <Label>{c.count}</Label>
      </View>
      <View style={{ height: 8, borderRadius: 4, backgroundColor: C.track }}>
        <View style={{ height: 8, borderRadius: 4, width: `${(c.count / max) * 100}%`, backgroundColor: C.primary }} />
      </View>
    </View>
  ));
}

function HourBars({ entries }: { entries: Entries }) {
  const { buckets, riskHour } = cravingByHour(entries);
  if (!entries.length) return <Body>{t('stats.noData')}</Body>;
  return (
    <>
      {riskHour !== null && <Body style={{ color: C.text, fontWeight: '600' }}>{t('stats.riskHour', { hour: riskHour })}</Body>}
      {buckets.map((b) => (
        <View key={b.from} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Label style={{ width: 64 }}>{`${b.from}–${b.from + 4} h`}</Label>
          <View style={{ flex: 1, height: 8, borderRadius: 4, backgroundColor: C.track }}>
            <View
              style={{ height: 8, borderRadius: 4, width: `${((b.avg ?? 0) / 10) * 100}%`, backgroundColor: C.relapse }}
            />
          </View>
          <Label style={{ width: 28, textAlign: 'right' }}>{b.avg === null ? '–' : b.avg.toFixed(1)}</Label>
        </View>
      ))}
    </>
  );
}
