import * as Haptics from 'expo-haptics';
import { router, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Linking, Platform, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { IconName } from '@/components/Icon';
import { Icon } from '@/components/Icon';
import { Button, Txt } from '@/components/ui';
import { useAllStreaks, useNow, useReasons, useSettings } from '@/hooks';
import { t } from '@/i18n';
import { notify } from '@/lib/confirm';
import { contactUrl, isContactType } from '@/lib/contact';
import { formatDuration } from '@/lib/format';
import { C, alpha, radius } from '@/theme';

const PHASE_MS = 4000;
const TIMER_MS = 10 * 60_000;
const native = Platform.OS !== 'web';
const BREATH = C.breath;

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

  const contactType = isContactType(settings.contactType) ? settings.contactType : 'phone';
  const contactLink = contactUrl(contactType, settings.contactValue);
  const contactLabel = settings.contactName || settings.contactValue;
  const call = () => {
    if (!contactLink) return router.push('/settings');
    Linking.openURL(contactLink).catch(() => notify(t('sos.callFailed')));
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.sosBg }}>
      <StatusBar style="light" />
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView contentContainerStyle={{ padding: 20, gap: 18, flexGrow: 1 }} showsVerticalScrollIndicator={false}>
          <View style={{ gap: 6 }}>
            <Txt variant="overline" color={C.sosLabel}>
              SOS
            </Txt>
            <Txt variant="title" color={C.sosText}>
              {t('sos.title')}
            </Txt>
            <Txt color={C.sosMuted}>{t('sos.intro')}</Txt>
          </View>

          <Breathing />

          <Pressable accessibilityRole="button" onPress={() => setReasonIdx((i) => i + 1)}>
            <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center', backgroundColor: C.sosCard, borderRadius: radius.md, padding: 16 }}>
              <Icon name="heart" size={22} color={C.breath} />
              <View style={{ flex: 1, gap: 4 }}>
                <Txt variant="overline" color={C.sosLabel}>
                  {t('sos.why')}
                </Txt>
                <Txt variant="bodyMed" color={C.sosText} style={{ fontSize: 15 }}>
                  {reason?.text ?? t('home.noReason')}
                </Txt>
                {holding >= 3_600_000 && (
                  <Txt variant="label" color={C.breath}>
                    {t('sos.holding', { duration: formatDuration(holding) })}
                  </Txt>
                )}
              </View>
            </View>
          </Pressable>

          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Tile
              icon="timer"
              active={!!timerEnd}
              label={timerEnd ? (remaining > 0 ? t('sos.timerRunning', { time: mmss }) : t('sos.timerDone')) : t('sos.timer')}
              onPress={() => setTimerEnd(timerEnd && remaining > 0 ? null : Date.now() + TIMER_MS)}
            />
            <Tile
              icon="water"
              active={water}
              label={water ? t('sos.waterDone') : t('sos.water')}
              onPress={() => {
                setWater(true);
                if (native) Haptics.selectionAsync().catch(() => {});
              }}
            />
          </View>

          <View style={{ flex: 1 }} />

          <Button
            variant="sos"
            icon={contactType === 'phone' || !contactLink ? 'phone' : 'message'}
            onPress={call}
            title={
              !contactLink
                ? t('sos.callSetup')
                : contactType === 'whatsapp'
                  ? t('sos.callWhatsapp', { name: contactLabel })
                  : contactType === 'messenger'
                    ? t('sos.callMessenger', { name: contactLabel })
                    : t('sos.call', { name: contactLabel })
            }
          />
          <Pressable
            accessibilityRole="link"
            onPress={() => router.push('/help')}
            style={{ minHeight: 44, justifyContent: 'center' }}>
            <Txt variant="label" color={C.sosMuted} style={{ textAlign: 'center', textDecorationLine: 'underline' }}>
              {t('sos.help')}
            </Txt>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function Tile({
  icon,
  label,
  onPress,
  active,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  active: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        minHeight: 96,
        borderRadius: radius.md,
        backgroundColor: active ? alpha(C.breath, 0.22) : 'transparent',
        borderWidth: 1,
        borderColor: active ? C.breath : C.sosBorder,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        padding: 10,
        opacity: pressed ? 0.8 : 1,
      })}>
      <Icon name={icon} size={24} color={C.sosText} />
      <Txt variant="label" color={C.sosText} style={{ textAlign: 'center', fontVariant: ['tabular-nums'] }}>
        {label}
      </Txt>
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
    <View style={{ alignItems: 'center', gap: 18 }}>
      <View style={{ width: 250, height: 250, alignItems: 'center', justifyContent: 'center' }}>
        {/* anneaux fixes */}
        <View style={{ position: 'absolute', width: 250, height: 250, borderRadius: 125, borderWidth: 1, borderColor: alpha(BREATH, 0.25) }} />
        <View style={{ position: 'absolute', width: 200, height: 200, borderRadius: 100, borderWidth: 1, borderColor: alpha(BREATH, 0.18) }} />
        {/* bulle qui respire */}
        <Animated.View
          style={{
            position: 'absolute',
            width: 240,
            height: 240,
            borderRadius: 120,
            backgroundColor: alpha(BREATH, 0.22),
            transform: [{ scale }],
          }}
        />
        <Txt variant="title" color={C.sosText} accessibilityLiveRegion="polite">
          {running ? (inhale ? t('sos.inhale') : t('sos.exhale')) : t('sos.ready')}
        </Txt>
        <Txt variant="label" color={C.sosMuted} style={{ marginTop: 2 }}>
          {t('sos.seconds')}
        </Txt>
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={running ? stop : start}
        style={({ pressed }) => ({
          minHeight: 44,
          paddingHorizontal: 22,
          borderRadius: radius.pill,
          borderWidth: 1,
          borderColor: C.sosBorder,
          backgroundColor: 'transparent',
          justifyContent: 'center',
          opacity: pressed ? 0.8 : 1,
        })}>
        <Txt variant="label" color={C.sosText}>
          {running ? t('sos.stop') : t('sos.start')}
        </Txt>
      </Pressable>
    </View>
  );
}
