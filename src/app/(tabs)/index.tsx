import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useMemo, useState } from 'react';
import { Animated, Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { ProgressRing } from '@/components/ProgressRing';
import { Body, Button, Card, Chip, H1, IconButton, Label, Screen } from '@/components/ui';
import { useQuery } from '@/db/events';
import { listStreaks, markCelebrated, type Addiction } from '@/db/repo';
import { pickDaily, useAddictions, useNow, useReasons, useSettings } from '@/hooks';
import { t, type TKey } from '@/i18n';
import { formatDuration, formatMoney, formatNumber, formatToday } from '@/lib/format';
import { MILESTONES, breakdown, nextMilestone, reachedMilestoneIndex, savings, streakStats } from '@/lib/time';
import { C, radius } from '@/theme';

export default function HomeScreen() {
  const addictions = useAddictions();
  const settings = useSettings();
  const today = useNow(60_000);
  const [selectedId, setSelectedId] = useState<number>();

  const selected = addictions?.find((a) => a.id === selectedId) ?? addictions?.[0];

  return (
    <Screen>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View>
          <Label style={{ fontSize: 13 }}>{formatToday(today)}</Label>
          <H1>{settings.displayName ? t('home.helloName', { name: settings.displayName }) : t('home.hello')}</H1>
        </View>
        <IconButton icon="settings" label={t('home.settings')} onPress={() => router.push('/settings')} />
      </View>

      {addictions === undefined ? null : addictions.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {addictions.map((a) => (
              <Chip
                key={a.id}
                label={a.name}
                color={a.color}
                selected={a.id === selected?.id}
                onPress={() => setSelectedId(a.id)}
              />
            ))}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('home.addAddiction')}
              onPress={() => router.push('/addiction/form')}
              style={{
                width: 38,
                height: 38,
                borderRadius: 19,
                borderWidth: 1,
                borderStyle: 'dashed',
                borderColor: C.muted,
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <Icon name="plus" size={18} />
            </Pressable>
          </ScrollView>
          {selected && <Counter addiction={selected} currency={settings.currency} />}
        </>
      )}
    </Screen>
  );
}

function EmptyState() {
  return (
    <Card style={{ gap: 12, padding: 20, marginTop: 24 }}>
      <H1>{t('home.emptyTitle')}</H1>
      <Body>{t('home.emptyText')}</Body>
      <Button title={t('home.emptyCta')} icon="plus" onPress={() => router.push('/addiction/form')} />
      <Button title={t('home.sos')} variant="sos" icon="alert" onPress={() => router.push('/sos')} />
    </Card>
  );
}

function Counter({ addiction, currency }: { addiction: Addiction; currency: string }) {
  const db = useSQLiteContext();
  const now = useNow();
  const streaks = useQuery((d) => listStreaks(d, addiction.id), [addiction.id]).data ?? [];
  const reasons = useReasons();
  const current = streaks.find((s) => s.endedAt === null);

  const elapsed = current ? now - current.startedAt : 0;
  const b = breakdown(elapsed);
  const next = nextMilestone(elapsed);
  const stats = streakStats(streaks, now);
  const reason = pickDaily(reasons, now);

  // Palier atteint et pas encore fêté pour cette série.
  const reached = reachedMilestoneIndex(elapsed);
  const toCelebrate = current && reached >= 0 && reached > current.celebrated ? reached : -1;

  const nextLabel =
    next.key === 'years' ? t('milestones.years', { n: next.years ?? 1 }) : t(`milestones.${next.key}` as TKey);

  return (
    <View style={{ gap: 16 }}>
      <View style={{ alignItems: 'center', gap: 10 }}>
        <ProgressRing progress={next.progress} color={addiction.color}>
          <View style={{ alignItems: 'center' }}>
            <Label style={{ fontSize: 13 }}>{t('home.since', { name: addiction.name })}</Label>
            <Text
              accessibilityLabel={`${b.days} ${t('units.days', { n: b.days })}`}
              style={{ fontSize: 72, fontWeight: '700', color: C.text, lineHeight: 80 }}>
              {b.days}
            </Text>
            <Text style={{ fontSize: 20, fontWeight: '600', color: C.text }}>{t('units.days', { n: b.days })}</Text>
            <Label style={{ fontSize: 13, marginTop: 6, fontVariant: ['tabular-nums'] }}>
              {t('units.hms', { h: b.hours, m: String(b.minutes).padStart(2, '0'), s: String(b.seconds).padStart(2, '0') })}
            </Label>
          </View>
        </ProgressRing>
        <Body style={{ textAlign: 'center' }}>
          {t('home.next', { milestone: nextLabel, remaining: formatDuration(next.remainingMs) })}
        </Body>
      </View>

      <View style={{ flexDirection: 'row', gap: 8 }}>
        {addiction.dailyCost > 0 && (
          <Stat label={t('home.saved')} value={formatMoney(savings(stats.totalMs, addiction.dailyCost), currency)} />
        )}
        <Stat label={t('home.record')} value={t('units.daysShort', { n: Math.floor(stats.recordMs / 86_400_000) })} />
        {addiction.unitsPerDay > 0 ? (
          <Stat
            label={t('home.avoided')}
            value={`${formatNumber(savings(stats.totalMs, addiction.unitsPerDay))} ${addiction.unitLabel}`.trim()}
          />
        ) : addiction.minutesPerDay > 0 ? (
          <Stat label={t('home.timeBack')} value={formatDuration(savings(stats.totalMs, addiction.minutesPerDay) * 60_000)} />
        ) : null}
      </View>

      <Pressable accessibilityRole="button" onPress={() => router.push('/reasons')}>
        <Card style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: radius.sm,
              backgroundColor: C.primarySoft,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <Icon name="heart" size={20} color={C.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Label>{t('home.reasonOfDay')}</Label>
            <Text style={{ fontSize: 14, fontWeight: '500', color: C.text }}>{reason?.text ?? t('home.noReason')}</Text>
          </View>
        </Card>
      </Pressable>

      <Button title={t('home.sos')} variant="sos" icon="alert" onPress={() => router.push('/sos')} />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Button
          title={t('home.details')}
          variant="secondary"
          icon="chart"
          style={{ flex: 1 }}
          onPress={() => router.push({ pathname: '/addiction/[id]', params: { id: addiction.id } })}
        />
        <Button
          title={t('home.relapse')}
          variant="secondary"
          icon="refresh"
          style={{ flex: 1 }}
          onPress={() => router.push({ pathname: '/relapse', params: { id: addiction.id } })}
        />
      </View>

      <Celebration
        visible={toCelebrate >= 0}
        milestone={reached >= 0 ? t(`milestones.${MILESTONES[reached].key}` as TKey) : ''}
        name={addiction.name}
        color={addiction.color}
        onClose={() => current && markCelebrated(db, current.id, toCelebrate)}
      />
    </View>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card style={{ flex: 1, padding: 12 }}>
      <Label>{label}</Label>
      <Text numberOfLines={1} adjustsFontSizeToFit style={{ fontSize: 17, fontWeight: '700', color: C.text, marginTop: 4 }}>
        {value}
      </Text>
    </Card>
  );
}

function Celebration({
  visible,
  milestone,
  name,
  color,
  onClose,
}: {
  visible: boolean;
  milestone: string;
  name: string;
  color: string;
  onClose: () => void;
}) {
  const [scale] = useState(() => new Animated.Value(0.6));
  const native = Platform.OS !== 'web';
  useEffect(() => {
    if (!visible) return;
    scale.setValue(0.6);
    Animated.spring(scale, { toValue: 1, friction: 4, useNativeDriver: native }).start();
    if (native) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  }, [visible, scale, native]);

  const text = useMemo(() => t('celebrate.text', { milestone, name }), [milestone, name]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(22,63,59,0.6)', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <Card style={{ alignItems: 'center', gap: 14, padding: 28, width: '100%', maxWidth: 360 }}>
          <Animated.View
            style={{
              transform: [{ scale }],
              width: 96,
              height: 96,
              borderRadius: 48,
              backgroundColor: color,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <Icon name="award" size={48} color={C.white} />
          </Animated.View>
          <H1>{t('celebrate.title')}</H1>
          <Body style={{ textAlign: 'center' }}>{text}</Body>
          <Button title={t('celebrate.cta')} onPress={onClose} style={{ alignSelf: 'stretch' }} />
        </Card>
      </View>
    </Modal>
  );
}
