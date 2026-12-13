import type { ReactNode } from 'react';
import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { C } from '@/theme';

/** Anneau de progression (style maquette) : piste beige, arc plein à bouts arrondis. */
export function ProgressRing({
  size = 260,
  stroke = 12,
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
        <Circle cx={c} cy={c} r={r} stroke={C.track} strokeWidth={stroke} fill="none" />
        {showArc && <Circle {...arc} stroke={color} strokeWidth={stroke} />}
      </Svg>
      {children}
    </View>
  );
}
