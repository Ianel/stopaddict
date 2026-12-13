import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path, type CircleProps } from 'react-native-svg';

import { t } from '@/i18n';
import { C, F } from '@/theme';
import { Txt } from './ui';

// Géométrie du logo dans un repère 100 x 100 (identique à scripts/make-icons.py).
const RING_R = 38;
const RING_W = 9;
const ARC = 0.82;
const CIRC = 2 * Math.PI * RING_R;
export const LEFT_LEAF = 'M50 56 C41 57 34 51 33 42 C42 41 49 46 50 56 Z';
export const RIGHT_LEAF = 'M47.5 50 C47.5 38 55 30 67 29 C67 41 60 48 52.5 50 Z';
export const STEM = 'M50 69 L50 50';

const native = Platform.OS !== 'web';
// Web : Animated ajoute `collapsable`, que le DOM SVG refuse (avertissement en développement).
function WebCircle({ collapsable: _collapsable, ...props }: CircleProps & { collapsable?: boolean }) {
  return <Circle {...props} />;
}
const AnimatedCircle = Animated.createAnimatedComponent(native ? Circle : WebCircle);
const SIZE = 168;

/** Durée minimale de l'animation avant de laisser place à l'app. */
const MIN_MS = 1300;

/**
 * Splash animé : l'anneau de progression se remplit, une pousse apparaît au centre,
 * puis le nom de l'app. Le splash natif (fond crème uni) est masqué dès que ce
 * composant est affiché, la transition est donc invisible.
 */
export function AnimatedSplash({ ready, onDone }: { ready: boolean; onDone: () => void }) {
  const [anim] = useState(() => ({
    track: new Animated.Value(0),
    arc: new Animated.Value(0),
    sprout: new Animated.Value(0),
    title: new Animated.Value(0),
    exit: new Animated.Value(0),
  }));
  const [played, setPlayed] = useState(false);

  // Entrée
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduce) => {
        if (!alive) return;
        if (reduce) {
          // Animations réduites : on affiche directement l'état final.
          Object.values(anim).forEach((v) => v !== anim.exit && v.setValue(1));
          setTimeout(() => alive && setPlayed(true), 400);
          return;
        }
        const out = Easing.out(Easing.cubic);
        Animated.parallel([
          Animated.timing(anim.track, {
            toValue: 1,
            duration: 250,
            easing: out,
            useNativeDriver: false,
          }),
          Animated.timing(anim.arc, {
            toValue: 1,
            duration: 750,
            delay: 150,
            easing: Easing.inOut(Easing.cubic),
            useNativeDriver: false,
          }),
          Animated.timing(anim.sprout, {
            toValue: 1,
            duration: 450,
            delay: 550,
            easing: Easing.out(Easing.back(1.8)),
            useNativeDriver: native,
          }),
          Animated.timing(anim.title, {
            toValue: 1,
            duration: 400,
            delay: 800,
            easing: out,
            useNativeDriver: native,
          }),
        ]).start();
        setTimeout(() => alive && setPlayed(true), MIN_MS);
      });
    return () => {
      alive = false;
    };
  }, [anim]);

  // Sortie : quand l'animation est jouée et que l'app est prête.
  useEffect(() => {
    if (!played || !ready) return;
    Animated.timing(anim.exit, {
      toValue: 1,
      duration: 320,
      easing: Easing.in(Easing.quad),
      useNativeDriver: native,
    }).start(({ finished }) => {
      if (finished) onDone();
    });
  }, [played, ready, anim, onDone]);

  const c = 50;
  return (
    <Animated.View
      pointerEvents={played && ready ? 'none' : 'auto'}
      accessibilityLabel="StopAddict"
      onLayout={() => SplashScreen.hideAsync().catch(() => {})}
      style={[
        StyleSheet.absoluteFill,
        styles.root,
        {
          opacity: anim.exit.interpolate({
            inputRange: [0, 1],
            outputRange: [1, 0],
          }),
        },
      ]}>
      <Animated.View
        style={{
          transform: [
            {
              scale: anim.exit.interpolate({
                inputRange: [0, 1],
                outputRange: [1, 1.06],
              }),
            },
          ],
        }}>
        <View style={{ width: SIZE, height: SIZE }}>
          <Svg width={SIZE} height={SIZE} viewBox="0 0 100 100" style={StyleSheet.absoluteFill}>
            <AnimatedCircle cx={c} cy={c} r={RING_R} stroke={C.track} strokeWidth={RING_W} fill="none" opacity={anim.track} />
            <AnimatedCircle
              cx={c}
              cy={c}
              r={RING_R}
              stroke={C.primary}
              strokeWidth={RING_W}
              fill="none"
              strokeLinecap="round"
              strokeDasharray={`${CIRC} ${CIRC}`}
              strokeDashoffset={anim.arc.interpolate({
                inputRange: [0, 1],
                outputRange: [CIRC, CIRC * (1 - ARC)],
              })}
              // Au tout début, le bout arrondi ferait un point isolé.
              opacity={anim.arc.interpolate({
                inputRange: [0, 0.02, 1],
                outputRange: [0, 1, 1],
              })}
              transform={`rotate(-90 ${c} ${c})`}
            />
          </Svg>
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              {
                opacity: anim.sprout.interpolate({
                  inputRange: [0, 0.3, 1],
                  outputRange: [0, 1, 1],
                }),
                // La pousse grandit depuis le pied de la tige.
                transformOrigin: '50% 69%',
                transform: [
                  {
                    scale: anim.sprout.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.2, 1],
                    }),
                  },
                ],
              },
            ]}>
            <Svg width={SIZE} height={SIZE} viewBox="0 0 100 100">
              <Path d={STEM} stroke={C.primary} strokeWidth={5} strokeLinecap="round" />
              <Path d={LEFT_LEAF} fill={C.primary} />
              <Path d={RIGHT_LEAF} fill={C.primary} />
            </Svg>
          </Animated.View>
        </View>
      </Animated.View>

      <Animated.View
        style={{
          alignItems: 'center',
          gap: 4,
          marginTop: 28,
          opacity: anim.title,
          transform: [
            {
              translateY: anim.title.interpolate({
                inputRange: [0, 1],
                outputRange: [12, 0],
              }),
            },
          ],
        }}>
        {ready && (
          <>
            <Txt variant="title" maxFontSizeMultiplier={1} style={{ fontFamily: F.display, fontSize: 30 }}>
              StopAddict
            </Txt>
            <Txt variant="label" maxFontSizeMultiplier={1} color={C.muted}>
              {t('splash.tagline')}
            </Txt>
          </>
        )}
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    backgroundColor: C.bg,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
});
