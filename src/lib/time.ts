// Logique pure (aucune dépendance) : durées, paliers, séries, calendrier.
// Testée avec `npm test` (node --test).

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

export type Breakdown = { days: number; hours: number; minutes: number; seconds: number };

export function breakdown(ms: number): Breakdown {
  const safe = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(safe / 86_400),
    hours: Math.floor((safe % 86_400) / 3600),
    minutes: Math.floor((safe % 3600) / 60),
    seconds: safe % 60,
  };
}

/** Paliers, du plus court au plus long. `key` sert de clé de traduction. */
export const MILESTONES = [
  { key: 'h24', ms: DAY },
  { key: 'd3', ms: 3 * DAY },
  { key: 'w1', ms: 7 * DAY },
  { key: 'm1', ms: 30 * DAY },
  { key: 'm3', ms: 90 * DAY },
  { key: 'm6', ms: 182 * DAY },
  { key: 'y1', ms: 365 * DAY },
] as const;

export type MilestoneKey = (typeof MILESTONES)[number]['key'];

/** Index du dernier palier atteint, -1 si aucun. */
export function reachedMilestoneIndex(elapsedMs: number): number {
  let idx = -1;
  MILESTONES.forEach((m, i) => {
    if (elapsedMs >= m.ms) idx = i;
  });
  return idx;
}

/**
 * Prochain palier et progression (0..1) depuis le palier précédent.
 * Après 1 an, les paliers continuent chaque année.
 */
export function nextMilestone(elapsedMs: number): {
  key: MilestoneKey | 'years';
  years?: number;
  remainingMs: number;
  progress: number;
} {
  const idx = reachedMilestoneIndex(elapsedMs);
  if (idx < MILESTONES.length - 1) {
    const next = MILESTONES[idx + 1];
    const prevMs = idx >= 0 ? MILESTONES[idx].ms : 0;
    return {
      key: next.key,
      remainingMs: next.ms - elapsedMs,
      progress: (elapsedMs - prevMs) / (next.ms - prevMs),
    };
  }
  const year = 365 * DAY;
  const years = Math.floor(elapsedMs / year) + 1;
  return {
    key: 'years',
    years,
    remainingMs: years * year - elapsedMs,
    progress: (elapsedMs - (years - 1) * year) / year,
  };
}

export type Streak = { id: number; startedAt: number; endedAt: number | null };

export function streakDuration(s: Streak, now: number): number {
  return Math.max(0, (s.endedAt ?? now) - s.startedAt);
}

export function streakStats(streaks: Streak[], now: number) {
  const durations = streaks.map((s) => streakDuration(s, now));
  const total = durations.reduce((a, b) => a + b, 0);
  return {
    count: streaks.length,
    relapses: streaks.filter((s) => s.endedAt !== null).length,
    recordMs: durations.length ? Math.max(...durations) : 0,
    averageMs: durations.length ? total / durations.length : 0,
    totalMs: total,
  };
}

/** Début de journée locale. */
export function startOfDay(t: number): number {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function addDays(t: number, n: number): number {
  const d = new Date(t);
  d.setDate(d.getDate() + n);
  return d.getTime();
}

export type DayStatus = 'clean' | 'relapse' | 'none' | 'future';

/**
 * Statut d'une journée : « relapse » si une série s'est terminée ce jour-là,
 * « clean » si la fin de journée (ou maintenant) est couverte par une série,
 * « none » avant le début du suivi.
 */
export function dayStatus(dayStart: number, streaks: Streak[], now: number): DayStatus {
  if (dayStart > now) return 'future';
  const dayEnd = addDays(dayStart, 1);
  if (streaks.some((s) => s.endedAt !== null && s.endedAt >= dayStart && s.endedAt < dayEnd)) {
    return 'relapse';
  }
  const probe = Math.min(dayEnd - 1, now);
  const covered = streaks.some((s) => s.startedAt <= probe && (s.endedAt === null || s.endedAt > probe));
  return covered ? 'clean' : 'none';
}

/** Argent économisé et unités évitées pour une durée donnée. */
export function savings(ms: number, perDay: number): number {
  return (ms / DAY) * perDay;
}
