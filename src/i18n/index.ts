import { getLocales } from 'expo-localization';

import fr, { type Dict } from './fr';

// Langues disponibles. Ajouter ici `mg` et `en` quand leurs fichiers existent.
const DICTS: Record<string, Dict> = { fr };
const FALLBACK = 'fr';

const deviceLang = getLocales()[0]?.languageCode ?? FALLBACK;
export const locale = DICTS[deviceLang] ? deviceLang : FALLBACK;
const dict: Dict = DICTS[locale];

// Chemins « a.b.c » valides du dictionnaire.
type Paths<T, P extends string = ''> = {
  [K in keyof T & string]: T[K] extends string
    ? `${P}${K}`
    : T[K] extends { one: string; other: string }
      ? `${P}${K}`
      : T[K] extends readonly unknown[]
        ? never
        : Paths<T[K], `${P}${K}.`>;
}[keyof T & string];

export type TKey = Paths<Dict>;
type Vars = Record<string, string | number>;

function lookup(path: string): unknown {
  return path.split('.').reduce<unknown>((o, k) => (o as Record<string, unknown> | undefined)?.[k], dict);
}

function interpolate(s: string, vars?: Vars) {
  return vars ? s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? `{${k}}`)) : s;
}

/**
 * Règle de pluriel faite main : Hermes (Android) ne fournit pas Intl.PluralRules.
 * Français : 0 et 1 au singulier ; anglais et malgache : 1 seulement.
 */
function pluralForm(n: number): 'one' | 'other' {
  const abs = Math.abs(n);
  if (locale === 'fr') return abs < 2 ? 'one' : 'other';
  return abs === 1 ? 'one' : 'other';
}

/** Traduit une clé. Pour un pluriel, passer `n`. */
export function t(key: TKey, vars?: Vars): string {
  const v = lookup(key);
  if (typeof v === 'string') return interpolate(v, vars);
  if (v && typeof v === 'object' && 'other' in v) {
    const n = Number(vars?.n ?? 0);
    const form = pluralForm(n);
    return interpolate((v as Record<string, string>)[form], vars);
  }
  return key;
}

/** Listes (humeurs, jours de la semaine…). */
export function tList(key: 'journal.moods' | 'stats.weekdays'): readonly string[] {
  return lookup(key) as string[];
}

export function tTrigger(id: string): string {
  return (dict.journal.triggerList as Record<string, string>)[id] ?? id;
}

export const TRIGGERS = Object.keys(fr.journal.triggerList);
