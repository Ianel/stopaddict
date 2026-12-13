import type { TextStyle } from 'react-native';

import type { AddictionKind } from '@/db/repo';

// Thème « clair et lumineux » : fond très clair, cartes blanches, bleu en couleur principale.
// Toutes les couleurs de l'app sont ici : changer la palette ne touche que ce fichier.

/** Teintes nommées, assez foncées pour être lisibles sur fond blanc (contraste ≥ 4,5:1 pour le texte). */
export const HUE = {
  blue: '#2563EB',
  teal: '#0F8A7E',
  violet: '#7C3AED',
  coral: '#DC4A26',
  amber: '#B45309',
  green: '#15803D',
  pink: '#C0267A',
  slate: '#64748B',
};

export const C = {
  bg: '#F4F7FC',
  surface: '#FFFFFF',
  surface2: '#EEF2F8',
  surfaceHi: '#E3E9F3',
  border: '#E2E8F0',
  borderHi: '#CBD5E1',
  text: '#0F172A',
  textSoft: '#334155',
  muted: '#64748B',
  track: '#E2E8F0',
  primary: HUE.blue,
  primarySoft: '#E8F0FE',
  onPrimary: '#FFFFFF',
  sos: HUE.coral,
  sosSoft: '#FDECE7',
  relapse: HUE.amber,
  white: '#FFFFFF',
  black: '#000000',
  backdrop: 'rgba(15,23,42,0.45)',
  shadow: '#1E3A8A',
};

export const radius = { sm: 14, md: 20, lg: 28, pill: 999 };

/** Dégradés : boutons et halo du haut d'écran. */
export const G = {
  primary: ['#3B82F6', '#2563EB'] as const,
  sos: ['#F06A43', '#DC4A26'] as const,
  glow: ['#DCE8FF', 'rgba(244,247,252,0)'] as const,
  sosGlow: ['#FDE3DA', 'rgba(244,247,252,0)'] as const,
};

/** Nunito : police arrondie, douce et lisible. */
export const F = {
  display: 'Nunito_800ExtraBold',
  displayMed: 'Nunito_700Bold',
  body: 'Nunito_400Regular',
  bodyMed: 'Nunito_600SemiBold',
  bodySemi: 'Nunito_700Bold',
};

/** Styles de texte : utiliser via <Txt variant="…">. */
export const TYPE = {
  hero: { fontFamily: F.display, fontSize: 76, lineHeight: 84 },
  title: { fontFamily: F.display, fontSize: 28, lineHeight: 36 },
  h2: { fontFamily: F.display, fontSize: 20, lineHeight: 27 },
  h3: { fontFamily: F.displayMed, fontSize: 17, lineHeight: 23 },
  stat: { fontFamily: F.display, fontSize: 20, lineHeight: 26 },
  body: { fontFamily: F.body, fontSize: 15, lineHeight: 22 },
  bodyMed: { fontFamily: F.bodyMed, fontSize: 15, lineHeight: 22 },
  button: { fontFamily: F.bodySemi, fontSize: 16, lineHeight: 21 },
  label: { fontFamily: F.bodyMed, fontSize: 13, lineHeight: 18 },
  caption: { fontFamily: F.body, fontSize: 12, lineHeight: 17 },
  overline: { fontFamily: F.bodySemi, fontSize: 11, lineHeight: 15, letterSpacing: 1 },
} satisfies Record<string, TextStyle>;

export type TypeVariant = keyof typeof TYPE;

/** Couleurs proposées pour une addiction. */
export const ADDICTION_COLORS = [HUE.blue, HUE.teal, HUE.violet, HUE.coral, HUE.amber, HUE.green, HUE.pink];

// Couleurs des versions précédentes (thème clair d'origine, puis thème sombre) → palette actuelle.
const LEGACY: Record<string, string> = {
  '#1F5C55': HUE.blue,
  '#2F6FA3': HUE.teal,
  '#7A4FA0': HUE.violet,
  '#B4462A': HUE.coral,
  '#B07A1F': HUE.amber,
  '#3F7D3A': HUE.green,
  '#A33E6B': HUE.pink,
  '#5FD3B4': HUE.blue,
  '#6AA8FF': HUE.teal,
  '#B58CFF': HUE.violet,
  '#FF7A59': HUE.coral,
  '#F2C15E': HUE.amber,
  '#7BD88F': HUE.green,
  '#FF7EB6': HUE.pink,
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

/** Ombre douce pour les cartes et boutons (iOS et Android). */
export function shadow(color: string = C.shadow, strength = 1) {
  return {
    shadowColor: color,
    shadowOpacity: 0.08 * strength,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2 * strength,
  };
}

export const KIND_DEFAULTS: Record<AddictionKind, { color: string; unitLabel: string }> = {
  tobacco: { color: HUE.blue, unitLabel: 'cig.' },
  alcohol: { color: HUE.violet, unitLabel: 'verres' },
  social: { color: HUE.teal, unitLabel: '' },
  sugar: { color: HUE.pink, unitLabel: '' },
  gambling: { color: HUE.amber, unitLabel: 'paris' },
  other: { color: HUE.green, unitLabel: '' },
};

export const KINDS = Object.keys(KIND_DEFAULTS) as AddictionKind[];
