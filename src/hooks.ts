import { useEffect, useState } from 'react';

import { useQuery } from '@/db/events';
import { getSettings, listAddictions, listReasons, listStreaks, type Settings } from '@/db/repo';
import { defaultCurrency } from '@/lib/format';

/** Horloge qui se rafraîchit à intervalle régulier (compteurs en direct). */
export function useNow(intervalMs = 1000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

export const DEFAULT_SETTINGS: Settings = {
  displayName: '',
  contactName: '',
  contactType: 'phone',
  contactValue: '',
  currency: defaultCurrency(),
};

export function useSettings(): Settings {
  return useQuery((db) => getSettings(db, DEFAULT_SETTINGS), []).data ?? DEFAULT_SETTINGS;
}

export function useAddictions() {
  return useQuery(listAddictions, []).data;
}

export function useAllStreaks() {
  return useQuery((db) => listStreaks(db), []).data ?? [];
}

export function useReasons() {
  return useQuery(listReasons, []).data ?? [];
}

/** Raison du jour : change chaque jour, stable dans la journée. */
export function pickDaily<T>(items: T[], now: number): T | undefined {
  if (!items.length) return undefined;
  const day = Math.floor(now / 86_400_000);
  return items[day % items.length];
}
