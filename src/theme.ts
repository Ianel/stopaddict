import type { AddictionKind } from '@/db/repo';

// Palette inspirée de la maquette : fond crème, vert profond, terre cuite pour le SOS.
export const C = {
  bg: '#F4F1EA',
  card: '#FFFFFF',
  text: '#1C2B2A',
  textSoft: '#3B4A47',
  muted: '#55625F',
  border: '#D9D3C7',
  track: '#E3DDD1',
  primary: '#1F5C55',
  primarySoft: '#E6EFEC',
  sos: '#B4462A',
  sosBg: '#163F3B',
  sosText: '#F4F1EA',
  sosMuted: '#CFE0DC',
  relapse: '#C98A2E',
  white: '#FFFFFF',
};

export const radius = { sm: 10, md: 14, lg: 22, pill: 999 };

export const ADDICTION_COLORS = ['#1F5C55', '#2F6FA3', '#7A4FA0', '#B4462A', '#B07A1F', '#3F7D3A', '#A33E6B'];

export const KIND_DEFAULTS: Record<AddictionKind, { color: string; unitLabel: string }> = {
  tobacco: { color: '#1F5C55', unitLabel: 'cig.' },
  alcohol: { color: '#7A4FA0', unitLabel: 'verres' },
  social: { color: '#2F6FA3', unitLabel: '' },
  sugar: { color: '#A33E6B', unitLabel: '' },
  gambling: { color: '#B07A1F', unitLabel: 'paris' },
  other: { color: '#3F7D3A', unitLabel: '' },
};

export const KINDS = Object.keys(KIND_DEFAULTS) as AddictionKind[];
