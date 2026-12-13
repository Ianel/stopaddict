import * as Haptics from 'expo-haptics';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Linking, Platform, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/Icon';
import { useNow, useAllStreaks, useReasons, useSettings } from '@/hooks';
import { t } from '@/i18n';
import { formatDuration } from '@/lib/format';
import { C, radius } from '@/theme';

const PHASE_MS = 4000;
const TIMER_MS = 10 * 60_000;
const native = Platform.OS !== 'web';

export default function SosScreen() {
  const settings = useSettings();
  const reasons = useReasons();
  const streaks = useAllStreaks();
  const now = useNow();

  // Plus longue série en cours, toutes addictions confondues.
  const holding = Math.max(0, ...streaks.filter((s) => s.endedAt === null).map((s) => now - s.startedAt));
  const [reasonIdx, setReasonIdx] = useState(0);
  const reason = reasons.length ? reasons[reasonIdx % reasons.length] : undefined;

  // Minuteur « attends 10 minutes »
  const [timerEnd, setTimerEnd] = useState<number | null>(null);
  const remaining = timerEnd ? Math.max(0, timerEnd - now) : 0;
  const [water, setWater] = useState(false);

  useEffect(() => {
    if (timerEnd && remaining === 0 && native) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
  }, [timerEnd, remaining]);

  const mmss = `${Math.floor(remaining / 60_000)}:${String(Math.floor((remaining % 60_000) / 1000)).padStart(2, '0')}`;

  const call = () => {
    if (settings.contactPhone) Linking.openURL(`tel:${settings.contactPhone.replace(/[^\d+]/g, '')}`);
    else router.push('/settings');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.sosBg }} edges={['top']}>
      <Animated.ScrollView contentContainerStyle={{ padding: 20, gap: 16, flexGrow: 1 }}>
        <Text style={{ fontSize: 22, fontWeight: '700', color: C.sosText }}>{t('sos.title')}</Text>
        <Text style={{ fontSize: 15, lineHeight: 22, color: C.sosMuted }}>{t('sos.intro')}</Text>

        <Breathing />

        <Pressable
          accessibilityRole="button"
          onPress={() => setReasonIdx((i) => i + 1)}
          style={{ backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: radius.md, padding: 14 }}>
          <Text style={{ fontSize: 12, color: '#B5CCC7' }}>{t('sos.why')}</Text>
          <Text style={{ fontSize: 15, fontWeight: '500', color: C.sosText, marginTop: 4, lineHeight: 21 }}>
            {reason?.text ?? t('home.noReason')}
            {holding >= 3_600_000 ? ` ${t('sos.holding', { duration: formatDuration(holding) })}` : ''}
          </Text>
        </Pressable>

        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Tile
            icon="timer"
            label={timerEnd ? (remaining > 0 ? t('sos.timerRunning', { time: mmss }) : t('sos.timerDone')) : t('sos.timer')}
            onPress={() => setTimerEnd(timerEnd && remaining > 0 ? null : Date.now() + TIMER_MS)}
          />
          <Tile
            icon="water"
            label={water ? t('sos.waterDone') : t('sos.water')}
            onPress={() => {
              setWater(true);
              if (native) Haptics.selectionAsync().catch(() => {});
            }}
          />
        </View>

        <View style={{ flex: 1 }} />

        <Pressable
          accessibilityRole="button"
          onPress={call}
          style={({ pressed }) => ({
            minHeight: 52,
            borderRadius: radius.pill,
            backgroundColor: C.sosText,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            opacity: pressed ? 0.85 : 1,
          })}>
          <Icon name="phone" size={18} color={C.sosBg} />
          <Text style={{ color: C.sosBg, fontSize: 16, fontWeight: '600' }}>
            {settings.contactPhone ? t('sos.call', { name: settings.contactName || settings.contactPhone }) : t('sos.callSetup')}
          </Text>
        </Pressable>
        <Pressable accessibilityRole="link" onPress={() => router.push('/help')} style={{ minHeight: 44, justifyContent: 'center' }}>
          <Text style={{ textAlign: 'center', fontSize: 14, color: C.sosMuted, textDecorationLine: 'underline' }}>{t('sos.help')}</Text>
        </Pressable>
      </Animated.ScrollView>
    </SafeAreaView>
  );
}

function Tile({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        minHeight: 76,
        borderRadius: radius.md,
        backgroundColor: 'rgba(255,255,255,0.08)',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        padding: 8,
        opacity: pressed ? 0.8 : 1,
      })}>
      <Icon name={icon} size={20} color={C.sosText} />
      <Text style={{ color: C.sosText, fontSize: 13, textAlign: 'center' }}>{label}</Text>
    </Pressable>
  );
}

/** Respiration guidée : 4 s inspiration, 4 s expiration. */
function Breathing() {
  const [running, setRunning] = useState(false);
  const [inhale, setInhale] = useState(true);
  const [scale] = useState(() => new Animated.Value(0.55));
  const loop = useRef<Animated.CompositeAnimation | null>(null);

  const stop = useCallback(() => {
    loop.current?.stop();
    setRunning(false);
    Animated.timing(scale, { toValue: 0.55, duration: 400, useNativeDriver: native }).start();
  }, [scale]);

  // Arrête l'exercice quand on quitte l'onglet.
  useFocusEffect(useCallback(() => stop, [stop]));

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setInhale((v) => !v), PHASE_MS);
    return () => clearInterval(id);
  }, [running]);

  const start = () => {
    setInhale(true);
    setRunning(true);
    const ease = Easing.inOut(Easing.ease);
    loop.current = Animated.loop(
      Animated.sequence([
        Animated.timing(scale, { toValue: 1, duration: PHASE_MS, easing: ease, useNativeDriver: native }),
        Animated.timing(scale, { toValue: 0.55, duration: PHASE_MS, easing: ease, useNativeDriver: native }),
      ]),
    );
    loop.current.start();
  };

  return (
    <View style={{ alignItems: 'center', gap: 16 }}>
      <View style={{ width: 240, height: 240, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ position: 'absolute', width: 240, height: 240, borderRadius: 120, backgroundColor: 'rgba(143,196,184,0.14)' }} />
        <Animated.View
          style={{
            position: 'absolute',
            width: 230,
            height: 230,
            borderRadius: 115,
            backgroundColor: 'rgba(143,196,184,0.32)',
            transform: [{ scale }],
          }}
        />
        <Text accessibilityLiveRegion="polite" style={{ fontSize: 28, fontWeight: '700', color: C.sosText }}>
          {running ? (inhale ? t('sos.inhale') : t('sos.exhale')) : t('sos.ready')}
        </Text>
        <Text style={{ fontSize: 13, color: C.sosMuted, marginTop: 4 }}>{t('sos.seconds')}</Text>
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={running ? stop : start}
        style={{
          minHeight: 44,
          paddingHorizontal: 24,
          borderRadius: radius.pill,
          borderWidth: 1,
          borderColor: 'rgba(255,255,255,0.35)',
          justifyContent: 'center',
        }}>
        <Text style={{ color: C.sosText, fontSize: 15, fontWeight: '500' }}>{running ? t('sos.stop') : t('sos.start')}</Text>
      </Pressable>
    </View>
  );
}
