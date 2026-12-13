import type { ColorValue } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import type { AddictionKind } from '@/db/repo';

const PATHS = {
  home: ['M3 10l9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'],
  book: ['M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z'],
  chart: ['M4 20V10', 'M10 20V4', 'M16 20v-7', 'M22 20H2'],
  alert: ['M12 8v4', 'M12 16h.01', 'circle:12,12,10'],
  // Roue crantée : 8 dents (rayons 7,4 → 10) et moyeu.
  settings: ['M10.21 4.82 L10.52 2.11 L13.48 2.11 L13.79 4.82 L15.81 5.66 L17.95 3.96 L20.04 6.05 L18.34 8.19 L19.18 10.21 L21.89 10.52 L21.89 13.48 L19.18 13.79 L18.34 15.81 L20.04 17.95 L17.95 20.04 L15.81 18.34 L13.79 19.18 L13.48 21.89 L10.52 21.89 L10.21 19.18 L8.19 18.34 L6.05 20.04 L3.96 17.95 L5.66 15.81 L4.82 13.79 L2.11 13.48 L2.11 10.52 L4.82 10.21 L5.66 8.19 L3.96 6.05 L6.05 3.96 L8.19 5.66Z', 'circle:12,12,3'],
  plus: ['M12 5v14', 'M5 12h14'],
  heart: ['M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z'],
  phone: ['M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z'],
  timer: ['circle:12,13,8', 'M12 9v4l2 2', 'M9 2h6'],
  water: ['M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z'],
  back: ['M15 18l-6-6 6-6'],
  chevron: ['M9 6l6 6-6 6'],
  trash: ['M3 6h18', 'M8 6V4h8v2', 'M6 6l1 15h10l1-15'],
  edit: ['M12 20h9', 'M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z'],
  refresh: ['M3 12a9 9 0 0 1 15.5-6.3L21 8', 'M21 3v5h-5', 'M21 12a9 9 0 0 1-15.5 6.3L3 16', 'M3 21v-5h5'],
  check: ['M20 6L9 17l-5-5'],
  message: ['M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z'],
  download: ['M12 3v12', 'M7 10l5 5 5-5', 'M5 21h14'],
  upload: ['M12 15V3', 'M7 8l5-5 5 5', 'M5 21h14'],
  award: ['circle:12,8,6', 'M8.2 13.2L7 22l5-3 5 3-1.2-8.8'],
  // Types d'addiction
  tobacco: ['M2 15h15v4H2z', 'M20 15v4', 'M17 9c0-2 2-2 2-4', 'M20 9c0-2 2-2 2-4'],
  alcohol: ['M8 2h8l-1 9a3 3 0 0 1-6 0z', 'M12 14v7', 'M8 22h8'],
  social: ['M5 2h14v20H5z', 'M11 18h2'],
  sugar: ['circle:12,12,6', 'M6 12L2 9v6z', 'M18 12l4-3v6z'],
  gambling: ['M4 4h16v16H4z', 'circle:9,9,1', 'circle:15,15,1', 'circle:15,9,1', 'circle:9,15,1'],
  other: ['circle:12,12,9', 'M8 12l3 3 5-6'],
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({
  name,
  size = 22,
  color = '#0F172A',
  strokeWidth = 2,
}: {
  name: IconName | AddictionKind;
  size?: number;
  color?: ColorValue;
  strokeWidth?: number;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      {PATHS[name].map((d, i) => {
        if (d.startsWith('circle:')) {
          const [cx, cy, r] = d.slice(7).split(',').map(Number);
          return <Circle key={i} cx={cx} cy={cy} r={r} />;
        }
        return <Path key={i} d={d} />;
      })}
    </Svg>
  );
}
