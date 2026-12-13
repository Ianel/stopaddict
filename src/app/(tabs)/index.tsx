import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useMemo, useState } from 'react';
import { Animated, Modal, Platform, Pressable, ScrollView, useWindowDimensions, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { ProgressRing } from '@/components/ProgressRing';
import { Button, Card, Chip, IconBadge, IconButton, Screen, Txt } from '@/components/ui';
import { useQuery } from '@/db/events';
import { listStreaks, markCelebrated, type Addiction } from '@/db/repo';
import { pickDaily, useAddictions, useNow, useReasons, useSettings } from '@/hooks';
import { t, type TKey } from '@/i18n';
import { formatCompact, formatDuration, formatMoney, formatToday } from '@/lib/format';
import { MILESTONES, breakdown, nextMilestone, reachedMilestoneIndex, savings, streakStats } from '@/lib/time';
import { C, accent, alpha, radius } from '@/theme';

export default function HomeScreen() {
  const addictions = useAddictions();
  const settings = useSettings();
  const today = useNow(60_000);
  const [selectedId, setSelectedId] = useState<number>();

  const selected = addictions?.find((a) => a.id === selectedId) ?? addictions?.[0];

  return (
    <Screen>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View style={{ gap: 2 }}>
          <Txt variant="label">{formatToday(today)}</Txt>
          <Txt variant="title">
            {settings.displayName ? t('home.helloName', { name: settings.displayName }) : t('home.hello')}
          </Txt>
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
                color={accent(a.color)}
                selected={a.id === selected?.id}
                onPress={() => setSelectedId(a.id)}
                icon={<Icon name={a.kind} size={15} color={a.id === selected?.id ? C.white : C.muted} />}
              />
            ))}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('home.addAddiction')}
              onPress={() => router.push('/addiction/form')}
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                borderWidth: 1,
                borderStyle: 'dashed',
                borderColor: C.borderHi,
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <Icon name="plus" size={18} color={C.textSoft} />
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
    <View style={{ gap: 20, marginTop: 32 }}>
      <View style={{ alignItems: 'center', gap: 16 }}>
        <ProgressRing progress={0.08} size={200}>
          <Icon name="heart" size={48} color={C.primary} strokeWidth={1.6} />
        </ProgressRing>
        <Txt variant="title" style={{ textAlign: 'center' }}>
          {t('home.emptyTitle')}
        </Txt>
        <Txt style={{ textAlign: 'center', maxWidth: 300 }}>{t('home.emptyText')}</Txt>
      </View>
      <Button title={t('home.emptyCta')} icon="plus" onPress={() => router.push('/addiction/form')} />
      <Button title={t('home.sos')} variant="secondary" icon="alert" onPress={() => router.push('/sos')} />
    </View>
  );
}

function Counter({ addiction, currency }: { addiction: Addiction; currency: string }) {
  const db = useSQLiteContext();
  const now = useNow();
  const streaks = useQuery((d) => listStreaks(d, addiction.id), [addiction.id]).data ?? [];
  const reasons = useReasons();
  const current = streaks.find((s) => s.endedAt === null);
  const color = accent(addiction.color);
  const { width } = useWindowDimensions();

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
  const pad = (n: number) => String(n).padStart(2, '0');
  const ringSize = Math.min(260, width - 80);
  // Diamètre utile à l'intérieur de l'anneau : tout le contenu doit y tenir.
  const inner = ringSize - 70;
  const heroSize = Math.round(ringSize * 0.27);
  // Dans l'anneau (taille fixe), la taille de police système n'agrandit pas le texte.
  const fixed = { maxFontSizeMultiplier: 1 };

  return (
    <View style={{ gap: 16 }}>
      <View style={{ alignItems: 'center', marginTop: 4 }}>
        <ProgressRing progress={next.progress} color={color} size={ringSize}>
          <View style={{ alignItems: 'center', width: inner, height: inner, justifyContent: 'center' }}>
            <Txt {...fixed} variant="overline" color={C.muted} numberOfLines={1} adjustsFontSizeToFit style={{ textAlign: 'center', maxWidth: inner * 0.8 }}>
              {t('details.current')}
            </Txt>
            <Txt
              {...fixed}
              variant="hero"
              numberOfLines={1}
              adjustsFontSizeToFit
              accessibilityLabel={`${b.days} ${t('units.days', { n: b.days })}`}
              style={{ fontSize: heroSize, lineHeight: Math.round(heroSize * 1.1), maxWidth: inner * 0.9, textAlign: 'center' }}>
              {b.days}
            </Txt>
            <Txt {...fixed} variant="h3" color={color} numberOfLines={1}>
              {t('units.days', { n: b.days })}
            </Txt>
            <View
              style={{
                marginTop: 8,
                paddingHorizontal: 10,
                paddingVertical: 4,
                borderRadius: 10,
                backgroundColor: C.surface2,
                maxWidth: inner * 0.85,
              }}>
              <Txt {...fixed} variant="caption" color={C.textSoft} numberOfLines={1} adjustsFontSizeToFit style={{ fontVariant: ['tabular-nums'] }}>
                {`${pad(b.hours)} h ${pad(b.minutes)} min ${pad(b.seconds)} s`}
              </Txt>
            </View>
          </View>
        </ProgressRing>
      </View>

      {/* Prochain palier : libellé et délai sur deux lignes, jamais coupés. */}
      <Card tint={color} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 }}>
        <IconBadge icon="award" color={color} size={36} />
        <View style={{ flex: 1 }}>
          <Txt variant="caption" color={C.muted}>
            {t('home.nextLabel')}
          </Txt>
          <Txt variant="bodyMed" color={C.text}>
            {nextLabel}
          </Txt>
        </View>
        <Txt variant="label" color={color} style={{ textAlign: 'right', flexShrink: 1 }}>
          {t('home.nextIn', { remaining: formatDuration(next.remainingMs) })}
        </Txt>
      </Card>

      {/* Chiffres clés : trois petites cartes, valeurs abrégées, libellés sur deux lignes si besoin. */}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {addiction.dailyCost > 0 && (
          <StatTile label={t('home.saved')} value={formatMoney(savings(stats.totalMs, addiction.dailyCost), currency, true)} />
        )}
        <StatTile label={t('home.record')} value={t('units.daysShort', { n: Math.floor(stats.recordMs / 86_400_000) })} />
        {addiction.unitsPerDay > 0 ? (
          <StatTile
            label={t('home.avoided')}
            value={`${formatCompact(savings(stats.totalMs, addiction.unitsPerDay))} ${addiction.unitLabel}`.trim()}
          />
        ) : addiction.minutesPerDay > 0 ? (
          <StatTile label={t('home.timeBack')} value={formatDuration(savings(stats.totalMs, addiction.minutesPerDay) * 60_000)} />
        ) : null}
      </View>

      <Pressable accessibilityRole="button" onPress={() => router.push('/reasons')}>
        <Card style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
          <IconBadge icon="heart" color={C.sos} />
          <View style={{ flex: 1, gap: 2 }}>
            <Txt variant="overline">{t('home.reasonOfDay')}</Txt>
            <Txt variant="bodyMed" color={C.text}>
              {reason?.text ?? t('home.noReason')}
            </Txt>
          </View>
          <Icon name="chevron" size={18} color={C.muted} />
        </Card>
      </Pressable>

      <Button title={t('home.sos')} variant="sos" icon="alert" onPress={() => router.push('/sos')} />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Button
          title={t('home.details')}
          variant="secondary"
          style={{ flex: 1 }}
          onPress={() => router.push({ pathname: '/addiction/[id]', params: { id: addiction.id } })}
        />
        <Button
          title={t('home.relapse')}
          variant="secondary"
          style={{ flex: 1 }}
          onPress={() => router.push({ pathname: '/relapse', params: { id: addiction.id } })}
        />
      </View>

      <Celebration
        visible={toCelebrate >= 0}
        milestone={reached >= 0 ? t(`milestones.${MILESTONES[reached].key}` as TKey) : ''}
        name={addiction.name}
        color={color}
        onClose={() => current && markCelebrated(db, current.id, toCelebrate)}
      />
    </View>
  );
}

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <Card style={{ flex: 1, paddingHorizontal: 10, paddingVertical: 12, gap: 4 }}>
      {/* La valeur rétrécit plutôt que d'être coupée. */}
      <Txt variant="stat" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>
        {value}
      </Txt>
      <Txt variant="caption" color={C.muted}>
        {label}
      </Txt>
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
      <View style={{ flex: 1, backgroundColor: C.backdrop, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <View
          style={{
            alignItems: 'center',
            gap: 14,
            padding: 28,
            width: '100%',
            maxWidth: 360,
            borderRadius: radius.lg,
            backgroundColor: C.surface,
            borderWidth: 1,
            borderColor: alpha(color, 0.35),
            overflow: 'hidden',
          }}>
          <Animated.View
            style={{
              transform: [{ scale }],
              width: 104,
              height: 104,
              borderRadius: 52,
              backgroundColor: alpha(color, 0.18),
              borderWidth: 2,
              borderColor: color,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <Icon name="award" size={50} color={color} strokeWidth={1.8} />
          </Animated.View>
          <Txt variant="overline" color={color}>
            {milestone}
          </Txt>
          <Txt variant="title">{t('celebrate.title')}</Txt>
          <Txt style={{ textAlign: 'center' }}>{text}</Txt>
          <View style={{ alignSelf: 'stretch', marginTop: 6 }}>
            <Button title={t('celebrate.cta')} onPress={onClose} />
          </View>
        </View>
      </View>
    </Modal>
  );
}
