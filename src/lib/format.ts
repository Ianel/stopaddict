import { getLocales } from 'expo-localization';

import { locale, t } from '@/i18n';
import { DAY, HOUR, breakdown } from './time';

const intlLocale = getLocales()[0]?.languageTag ?? locale;

/** Durée lisible : « 47 jours », « 5 h 12 min », « 8 min ». */
export function formatDuration(ms: number): string {
  const b = breakdown(ms);
  if (ms >= DAY) return `${b.days} ${t('units.days', { n: b.days })}`;
  if (ms >= HOUR) return `${t('units.hoursShort', { n: b.hours })} ${t('units.minutesShort', { n: b.minutes })}`;
  return t('units.minutesShort', { n: b.minutes });
}

// Le moteur Hermes n'a pas toutes les API Intl selon la plateforme :
// chaque format a un repli simple pour ne jamais faire planter un écran.
const pad = (n: number) => String(n).padStart(2, '0');

function safe(format: () => string, fallback: () => string): string {
  try {
    return format();
  } catch {
    return fallback();
  }
}

export function formatNumber(n: number, digits = 0): string {
  return safe(
    () => new Intl.NumberFormat(intlLocale, { maximumFractionDigits: digits }).format(n),
    () => String(Number(n.toFixed(digits))),
  );
}

/** Nombre court pour les petites cartes : 950, 12 400 → « 12,4 k », 3 200 000 → « 3,2 M ». */
export function formatCompact(n: number): string {
  if (n >= 1_000_000) return `${formatNumber(n / 1_000_000, 1)} M`;
  if (n >= 10_000) return `${formatNumber(n / 1000, 1)} k`;
  return formatNumber(n, n < 100 ? 1 : 0);
}

export function formatMoney(n: number, currency: string, compact = false): string {
  return `${compact ? formatCompact(n) : formatNumber(n, n < 100 ? 2 : 0)} ${currency}`;
}

const isoDate = (ms: number) => {
  const d = new Date(ms);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
};

export function formatDate(ms: number): string {
  return safe(
    () => new Intl.DateTimeFormat(intlLocale, { day: 'numeric', month: 'short', year: 'numeric' }).format(ms),
    () => isoDate(ms),
  );
}

export function formatDateTime(ms: number): string {
  return safe(
    () =>
      new Intl.DateTimeFormat(intlLocale, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(ms),
    () => {
      const d = new Date(ms);
      return `${isoDate(ms)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    },
  );
}

export function formatToday(ms: number): string {
  const s = safe(
    () => new Intl.DateTimeFormat(intlLocale, { weekday: 'long', day: 'numeric', month: 'long' }).format(ms),
    () => isoDate(ms),
  );
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Devise par défaut selon la région de l'appareil (Ariary à Madagascar). */
export function defaultCurrency(): string {
  const l = getLocales()[0];
  if (l?.regionCode === 'MG') return 'Ar';
  return l?.currencySymbol ?? '€';
}
