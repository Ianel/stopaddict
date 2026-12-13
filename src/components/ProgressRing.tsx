import { useId, type ReactNode } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';

import { C, alpha } from '@/theme';

/** Anneau de progression lumineux : piste discrète, arc en dégradé, halo. */
export function ProgressRing({
  size = 260,
  stroke = 14,
  progress,
  color = C.primary,
  children,
}: {
  size?: number;
  stroke?: number;
  progress: number;
  color?: string;
  children?: ReactNode;
}) {
  const id = useId().replace(/:/g, '');
  const r = (size - stroke * 2.4) / 2;
  const circ = 2 * Math.PI * r;
  const p = Math.min(1, Math.max(0, progress));
  // Sous ~1 %, l'arc ne serait qu'un point isolé : on ne le dessine pas.
  const showArc = p >= 0.01;
  const c = size / 2;
  const arc = {
    cx: c,
    cy: c,
    r,
    fill: 'none',
    strokeLinecap: 'round' as const,
    strokeDasharray: `${circ * p} ${circ}`,
    transform: `rotate(-90 ${c} ${c})`,
  };

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Defs>
          <LinearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={color} stopOpacity={1} />
            <Stop offset="1" stopColor={color} stopOpacity={0.55} />
          </LinearGradient>
        </Defs>
        {/* disque intérieur */}
        <Circle cx={c} cy={c} r={r - stroke} fill={alpha(color, 0.05)} />
        <Circle cx={c} cy={c} r={r} stroke={C.track} strokeWidth={stroke} fill="none" />
        {showArc && (
          <>
            {/* halo, seulement quand l'arc est assez long pour ne pas faire une tache */}
            {p >= 0.06 && <Circle {...arc} stroke={alpha(color, 0.14)} strokeWidth={stroke * 1.8} />}
            <Circle {...arc} stroke={`url(#g${id})`} strokeWidth={stroke} />
          </>
        )}
      </Svg>
      {children}
    </View>
  );
}
