import { useState } from 'react';
import { View } from 'react-native';

import { Card, Chip, IconBadge, Screen, Section, Txt } from '@/components/ui';
import type { IconName } from '@/components/Icon';
import { useQuery } from '@/db/events';
import { listJournal, listStreaks } from '@/db/repo';
import { useAddictions, useNow } from '@/hooks';
import { t, tList, tTrigger } from '@/i18n';
import { cravingByHour, dailyAverages, triggerCounts } from '@/lib/analysis';
import { formatDuration } from '@/lib/format';
import { DAY, addDays, dayStatus, startOfDay, streakStats } from '@/lib/time';
import { C, F, HUE, accent, alpha } from '@/theme';

export default function StatsScreen() {
  const now = useNow(60_000);
  const addictions = useAddictions() ?? [];
  const [selectedId, setSelectedId] = useState<number>();
  const selected = addictions.find((a) => a.id === selectedId) ?? addictions[0];
  const color = selected ? accent(selected.color) : C.primary;
  const streaks = useQuery((db) => (selected ? listStreaks(db, selected.id) : Promise.resolve([])), [selected?.id]).data ?? [];
  const journalAll = useQuery((db) => listJournal(db, now - 60 * DAY), [Math.floor(now / DAY)]).data ?? [];
  const journal = selected ? journalAll.filter((e) => e.addictionId === null || e.addictionId === selected.id) : journalAll;

  const stats = streakStats(streaks, now);
  const current = streaks.find((s) => s.endedAt === null);

  return (
    <Screen glow={[alpha(color, 0.16), alpha(C.bg, 0)]}>
      <Txt variant="title">{t('stats.title')}</Txt>

      {addictions.length > 1 && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {addictions.map((a) => (
            <Chip key={a.id} label={a.name} color={accent(a.color)} selected={a.id === selected?.id} onPress={() => setSelectedId(a.id)} />
          ))}
        </View>
      )}

      {selected && (
        <>
          <Section title={t('stats.streaks')}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              <Tile icon="timer" color={color} label={t('details.current')} value={formatDuration(current ? now - current.startedAt : 0)} />
              <Tile icon="award" color={C.relapse} label={t('details.record')} value={formatDuration(stats.recordMs)} />
              <Tile icon="chart" color={HUE.teal} label={t('details.average')} value={formatDuration(stats.averageMs)} />
              <Tile icon="refresh" color={HUE.violet} label={t('details.attempts')} value={String(stats.count)} />
            </View>
          </Section>

          <Section title={t('stats.calendar')}>
            <Card>
              <Calendar streaks={streaks} now={now} color={color} />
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
        <Card style={{ gap: 14 }}>
          <TriggerBars entries={journal} />
        </Card>
      </Section>

      <Section title={t('stats.hours')}>
        <Card style={{ gap: 12 }}>
          <HourBars entries={journal} />
        </Card>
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
          <Txt key={i} variant="caption" color={C.muted} style={{ flex: 1, textAlign: 'center' }}>
            {d}
          </Txt>
        ))}
      </View>
      {[0, 1, 2, 3, 4].map((w) => (
        <View key={w} style={{ flexDirection: 'row', gap: 6 }}>
          {days.slice(w * 7, w * 7 + 7).map((d) => {
            const s = dayStatus(d, streaks, now);
            const tone = s === 'clean' ? color : s === 'relapse' ? C.relapse : null;
            return (
              <View
                key={d}
                accessibilityLabel={`${new Date(d).getDate()} : ${s === 'clean' ? t('stats.legendClean') : s === 'relapse' ? t('stats.legendRelapse') : ''}`}
                style={{
                  flex: 1,
                  aspectRatio: 1,
                  borderRadius: 10,
                  backgroundColor: tone ? alpha(tone, 0.22) : s === 'future' ? 'transparent' : C.surface2,
                  borderWidth: d === today ? 1.5 : 1,
                  borderColor: d === today ? C.text : tone ? alpha(tone, 0.5) : s === 'future' ? C.border : 'transparent',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                <Txt variant="caption" color={tone ?? C.muted} style={{ fontFamily: tone ? F.bodySemi : F.body }}>
                  {new Date(d).getDate()}
                </Txt>
              </View>
            );
          })}
        </View>
      ))}
      <View style={{ flexDirection: 'row', gap: 16, marginTop: 6 }}>
        <Legend color={color} label={t('stats.legendClean')} />
        <Legend color={C.relapse} label={t('stats.legendRelapse')} />
      </View>
    </View>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color }} />
      <Txt variant="caption" color={C.textSoft}>
        {label}
      </Txt>
    </View>
  );
}

type Entries = Parameters<typeof dailyAverages>[0];

function Empty() {
  return <Txt color={C.muted}>{t('stats.noData')}</Txt>;
}

function MoodChart({ entries, now }: { entries: Entries; now: number }) {
  const data = dailyAverages(entries, 14, now);
  if (!data.some((d) => d.mood !== null)) return <Empty />;
  const H = 120;
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 4, height: H }}>
        {data.map((d) => (
          <View key={d.day} style={{ flex: 1, flexDirection: 'row', alignItems: 'flex-end', gap: 2, height: H }}>
            <View style={{ flex: 1, height: d.mood ? (d.mood / 5) * H : 3, backgroundColor: d.mood ? C.primary : C.track, borderRadius: 4 }} />
            <View style={{ flex: 1, height: d.craving ? (d.craving / 10) * H : 3, backgroundColor: d.craving ? C.sos : C.track, borderRadius: 4 }} />
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 16 }}>
        <Legend color={C.primary} label={`${t('stats.mood')} (1–5)`} />
        <Legend color={C.sos} label={`${t('stats.craving')} (0–10)`} />
      </View>
    </View>
  );
}

function Bar({ ratio, color }: { ratio: number; color: string }) {
  return (
    <View style={{ height: 8, borderRadius: 4, backgroundColor: C.track, flex: 1 }}>
      <View style={{ height: 8, borderRadius: 4, width: `${Math.max(0, Math.min(1, ratio)) * 100}%`, backgroundColor: color }} />
    </View>
  );
}

function TriggerBars({ entries }: { entries: Entries }) {
  const counts = triggerCounts(entries).slice(0, 6);
  if (!counts.length) return <Empty />;
  const max = counts[0].count;
  return counts.map((c) => (
    <View key={c.id} style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Txt variant="bodyMed" color={C.text} style={{ fontSize: 14 }}>
          {tTrigger(c.id)}
        </Txt>
        <Txt variant="label">{c.count}</Txt>
      </View>
      <Bar ratio={c.count / max} color={C.relapse} />
    </View>
  ));
}

function HourBars({ entries }: { entries: Entries }) {
  const { buckets, riskHour } = cravingByHour(entries);
  if (!entries.length) return <Empty />;
  return (
    <>
      {riskHour !== null && (
        <Card tint={C.sos} style={{ padding: 12 }}>
          <Txt variant="bodyMed" color={C.text}>
            {t('stats.riskHour', { hour: riskHour })}
          </Txt>
        </Card>
      )}
      {buckets.map((b) => (
        <View key={b.from} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Txt variant="caption" color={C.muted} style={{ width: 60 }}>{`${b.from}–${b.from + 4} h`}</Txt>
          <Bar ratio={(b.avg ?? 0) / 10} color={C.sos} />
          <Txt variant="caption" color={C.textSoft} style={{ width: 28, textAlign: 'right' }}>
            {b.avg === null ? '–' : b.avg.toFixed(1)}
          </Txt>
        </View>
      ))}
    </>
  );
}
