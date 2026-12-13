import type { TextStyle } from 'react-native';

import type { AddictionKind } from '@/db/repo';

// Thème de la maquette d'origine : fond crème, vert profond, terre cuite pour le SOS,
// aplats sans dégradé ni ombre. Toutes les couleurs de l'app sont ici.

/** Teintes nommées de la maquette. */
export const HUE = {
  teal: '#1F5C55',
  blue: '#2F6FA3',
  violet: '#7A4FA0',
  coral: '#B4462A',
  amber: '#B07A1F',
  green: '#3F7D3A',
  pink: '#A33E6B',
  slate: '#55625F',
};

export const C = {
  bg: '#F4F1EA',
  surface: '#FFFFFF',
  surface2: '#F4F1EA',
  surfaceHi: '#E3DDD1',
  border: '#D9D3C7',
  borderHi: '#8A948F',
  cardBorder: 'transparent',
  text: '#1C2B2A',
  textSoft: '#3B4A47',
  muted: '#55625F',
  track: '#E3DDD1',
  primary: HUE.teal,
  primarySoft: '#E6EFEC',
  onPrimary: '#FFFFFF',
  sos: '#C2502E',
  sosSoft: '#F6E3DC',
  relapse: HUE.amber,
  white: '#FFFFFF',
  black: '#000000',
  backdrop: 'rgba(22,63,59,0.6)',
  shadow: '#1C2B2A',
  // Écran SOS (vert sombre)
  sosBg: '#163F3B',
  sosText: '#F4F1EA',
  sosMuted: '#CFE0DC',
  sosLabel: '#B5CCC7',
  sosCard: 'rgba(255,255,255,0.08)',
  sosBorder: 'rgba(255,255,255,0.35)',
  breath: '#8FC4B8',
};

export const radius = { sm: 10, md: 14, lg: 22, pill: 999 };

/** Aplats (même couleur aux deux extrémités) : la maquette n'a pas de dégradé. */
export const G = {
  primary: [HUE.teal, HUE.teal] as const,
  sos: ['#C2502E', '#C2502E'] as const,
};

export const F = {
  display: 'SpaceGrotesk_700Bold',
  displayMed: 'SpaceGrotesk_500Medium',
  body: 'Inter_400Regular',
  bodyMed: 'Inter_500Medium',
  bodySemi: 'Inter_600SemiBold',
};

/** Styles de texte : utiliser via <Txt variant="…">. Sur Android, la hauteur de ligne est laissée au système. */
export const TYPE = {
  hero: { fontFamily: F.display, fontSize: 72, lineHeight: 76 },
  title: { fontFamily: F.display, fontSize: 24, lineHeight: 30 },
  h2: { fontFamily: F.display, fontSize: 20, lineHeight: 26 },
  h3: { fontFamily: F.displayMed, fontSize: 18, lineHeight: 24 },
  stat: { fontFamily: F.display, fontSize: 17, lineHeight: 22 },
  body: { fontFamily: F.body, fontSize: 15, lineHeight: 22 },
  bodyMed: { fontFamily: F.bodyMed, fontSize: 14, lineHeight: 20 },
  button: { fontFamily: F.bodySemi, fontSize: 16, lineHeight: 21 },
  label: { fontFamily: F.body, fontSize: 13, lineHeight: 18 },
  caption: { fontFamily: F.body, fontSize: 12, lineHeight: 16 },
  overline: { fontFamily: F.bodyMed, fontSize: 12, lineHeight: 16 },
} satisfies Record<string, TextStyle>;

export type TypeVariant = keyof typeof TYPE;

/** Couleurs proposées pour une addiction (palette de la maquette). */
export const ADDICTION_COLORS = [HUE.teal, HUE.blue, HUE.violet, HUE.coral, HUE.amber, HUE.green, HUE.pink];

// Couleurs enregistrées sous les thèmes précédents → palette de la maquette (même position).
const LEGACY: Record<string, string> = {
  // thème sombre
  '#5FD3B4': HUE.teal,
  '#6AA8FF': HUE.blue,
  '#B58CFF': HUE.violet,
  '#FF7A59': HUE.coral,
  '#F2C15E': HUE.amber,
  '#7BD88F': HUE.green,
  '#FF7EB6': HUE.pink,
  // thème clair bleu
  '#2563EB': HUE.teal,
  '#0F8A7E': HUE.blue,
  '#7C3AED': HUE.violet,
  '#DC4A26': HUE.coral,
  '#B45309': HUE.amber,
  '#15803D': HUE.green,
  '#C0267A': HUE.pink,
};

/** Couleur d'affichage d'une addiction (convertit les anciennes couleurs). */
export function accent(color: string): string {
  return LEGACY[color.toUpperCase()] ?? color;
}

/** Ajoute une transparence à une couleur #RRGGBB. */
export function alpha(hex: string, a: number): string {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.replace(/./g, (c) => c + c) : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

/** La maquette n'a pas d'ombre : conservé pour garder une seule façon de l'activer. */
export function shadow(_color?: string, _strength?: number) {
  return {};
}

export const KIND_DEFAULTS: Record<AddictionKind, { color: string; unitLabel: string }> = {
  tobacco: { color: HUE.teal, unitLabel: 'cig.' },
  alcohol: { color: HUE.violet, unitLabel: 'verres' },
  social: { color: HUE.blue, unitLabel: '' },
  sugar: { color: HUE.pink, unitLabel: '' },
  gambling: { color: HUE.amber, unitLabel: 'paris' },
  other: { color: HUE.green, unitLabel: '' },
};

export const KINDS = Object.keys(KIND_DEFAULTS) as AddictionKind[];
