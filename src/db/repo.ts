import type { SQLiteDatabase } from 'expo-sqlite';

import type { Streak } from '@/lib/time';
import { notifyChange } from './events';

export type AddictionKind = 'tobacco' | 'alcohol' | 'social' | 'sugar' | 'gambling' | 'other';

export type Addiction = {
  id: number;
  name: string;
  kind: AddictionKind;
  color: string;
  dailyCost: number;
  unitsPerDay: number;
  unitLabel: string;
  minutesPerDay: number;
  createdAt: number;
};

export type AddictionInput = Omit<Addiction, 'id' | 'createdAt'> & { startedAt: number };

export type StreakRow = Streak & { addictionId: number; relapseNote: string | null; celebrated: number };

export type JournalEntry = {
  id: number;
  createdAt: number;
  addictionId: number | null;
  mood: number;
  craving: number;
  triggers: string[];
  note: string;
};

export type Reason = { id: number; text: string; createdAt: number };

// ---------- Addictions ----------

type AddictionDb = {
  id: number;
  name: string;
  kind: AddictionKind;
  color: string;
  daily_cost: number;
  units_per_day: number;
  unit_label: string;
  minutes_per_day: number;
  created_at: number;
};

const toAddiction = (r: AddictionDb): Addiction => ({
  id: r.id,
  name: r.name,
  kind: r.kind,
  color: r.color,
  dailyCost: r.daily_cost,
  unitsPerDay: r.units_per_day,
  unitLabel: r.unit_label,
  minutesPerDay: r.minutes_per_day,
  createdAt: r.created_at,
});

export async function listAddictions(db: SQLiteDatabase): Promise<Addiction[]> {
  const rows = await db.getAllAsync<AddictionDb>('SELECT * FROM addictions ORDER BY position, id');
  return rows.map(toAddiction);
}

export async function getAddiction(db: SQLiteDatabase, id: number): Promise<Addiction | null> {
  const r = await db.getFirstAsync<AddictionDb>('SELECT * FROM addictions WHERE id = ?', id);
  return r ? toAddiction(r) : null;
}

export async function createAddiction(db: SQLiteDatabase, a: AddictionInput): Promise<number> {
  let id = 0;
  await db.withTransactionAsync(async () => {
    const res = await db.runAsync(
      `INSERT INTO addictions (name, kind, color, daily_cost, units_per_day, unit_label, minutes_per_day, position, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, (SELECT COALESCE(MAX(position), 0) + 1 FROM addictions), ?)`,
      a.name, a.kind, a.color, a.dailyCost, a.unitsPerDay, a.unitLabel, a.minutesPerDay, Date.now(),
    );
    id = res.lastInsertRowId;
    await db.runAsync('INSERT INTO streaks (addiction_id, started_at) VALUES (?, ?)', id, a.startedAt);
  });
  notifyChange();
  return id;
}

/** Met à jour l'addiction ; la date de départ modifie la série en cours. */
export async function updateAddiction(db: SQLiteDatabase, id: number, a: AddictionInput): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `UPDATE addictions SET name = ?, kind = ?, color = ?, daily_cost = ?, units_per_day = ?, unit_label = ?, minutes_per_day = ?
       WHERE id = ?`,
      a.name, a.kind, a.color, a.dailyCost, a.unitsPerDay, a.unitLabel, a.minutesPerDay, id,
    );
    await db.runAsync(
      'UPDATE streaks SET started_at = ?, celebrated = -1 WHERE addiction_id = ? AND ended_at IS NULL',
      a.startedAt, id,
    );
  });
  notifyChange();
}

export async function deleteAddiction(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM addictions WHERE id = ?', id);
  notifyChange();
}

// ---------- Séries ----------

type StreakDb = {
  id: number;
  addiction_id: number;
  started_at: number;
  ended_at: number | null;
  relapse_note: string | null;
  celebrated: number;
};

const toStreak = (r: StreakDb): StreakRow => ({
  id: r.id,
  addictionId: r.addiction_id,
  startedAt: r.started_at,
  endedAt: r.ended_at,
  relapseNote: r.relapse_note,
  celebrated: r.celebrated,
});

export async function listStreaks(db: SQLiteDatabase, addictionId?: number): Promise<StreakRow[]> {
  const rows =
    addictionId === undefined
      ? await db.getAllAsync<StreakDb>('SELECT * FROM streaks ORDER BY started_at')
      : await db.getAllAsync<StreakDb>(
          'SELECT * FROM streaks WHERE addiction_id = ? ORDER BY started_at',
          addictionId,
        );
  return rows.map(toStreak);
}

/**
 * Rechute : clôt la série en cours et en ouvre une nouvelle au même instant.
 * L'historique n'est jamais effacé. Retourne la durée de la série clôturée.
 */
export async function relapse(db: SQLiteDatabase, addictionId: number, note: string, at = Date.now()) {
  let previousMs = 0;
  await db.withTransactionAsync(async () => {
    const current = await db.getFirstAsync<StreakDb>(
      'SELECT * FROM streaks WHERE addiction_id = ? AND ended_at IS NULL',
      addictionId,
    );
    if (current) {
      const end = Math.max(at, current.started_at);
      previousMs = end - current.started_at;
      await db.runAsync(
        'UPDATE streaks SET ended_at = ?, relapse_note = ? WHERE id = ?',
        end, note.trim() || null, current.id,
      );
    }
    await db.runAsync('INSERT INTO streaks (addiction_id, started_at) VALUES (?, ?)', addictionId, at);
  });
  notifyChange();
  return previousMs;
}

export async function markCelebrated(db: SQLiteDatabase, streakId: number, index: number) {
  await db.runAsync('UPDATE streaks SET celebrated = ? WHERE id = ? AND celebrated < ?', index, streakId, index);
  notifyChange();
}

// ---------- Journal ----------

type JournalDb = {
  id: number;
  created_at: number;
  addiction_id: number | null;
  mood: number;
  craving: number;
  triggers: string;
  note: string;
};

const toEntry = (r: JournalDb): JournalEntry => ({
  id: r.id,
  createdAt: r.created_at,
  addictionId: r.addiction_id,
  mood: r.mood,
  craving: r.craving,
  triggers: safeParse(r.triggers),
  note: r.note,
});

function safeParse(s: string): string[] {
  try {
    const v = JSON.parse(s);
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export async function listJournal(db: SQLiteDatabase, sinceMs = 0): Promise<JournalEntry[]> {
  const rows = await db.getAllAsync<JournalDb>(
    'SELECT * FROM journal WHERE created_at >= ? ORDER BY created_at DESC',
    sinceMs,
  );
  return rows.map(toEntry);
}

export async function addJournal(db: SQLiteDatabase, e: Omit<JournalEntry, 'id' | 'createdAt'>) {
  await db.runAsync(
    'INSERT INTO journal (created_at, addiction_id, mood, craving, triggers, note) VALUES (?, ?, ?, ?, ?, ?)',
    Date.now(), e.addictionId, e.mood, e.craving, JSON.stringify(e.triggers), e.note.trim(),
  );
  notifyChange();
}

export async function deleteJournal(db: SQLiteDatabase, id: number) {
  await db.runAsync('DELETE FROM journal WHERE id = ?', id);
  notifyChange();
}

// ---------- Raisons ----------

export async function listReasons(db: SQLiteDatabase): Promise<Reason[]> {
  return db.getAllAsync<Reason>('SELECT id, text, created_at AS createdAt FROM reasons ORDER BY id');
}

export async function addReason(db: SQLiteDatabase, text: string) {
  if (!text.trim()) return;
  await db.runAsync('INSERT INTO reasons (text, created_at) VALUES (?, ?)', text.trim(), Date.now());
  notifyChange();
}

export async function deleteReason(db: SQLiteDatabase, id: number) {
  await db.runAsync('DELETE FROM reasons WHERE id = ?', id);
  notifyChange();
}

// ---------- Réglages ----------

export type Settings = {
  displayName: string;
  contactName: string;
  /** 'phone' | 'whatsapp' | 'messenger' (voir lib/contact). */
  contactType: string;
  /** Numéro, lien ou nom d'utilisateur, selon `contactType`. */
  contactValue: string;
  currency: string;
};

export async function getSettings(db: SQLiteDatabase, defaults: Settings): Promise<Settings> {
  const rows = await db.getAllAsync<{ key: string; value: string }>('SELECT key, value FROM settings');
  const out = { ...defaults };
  for (const r of rows) {
    if (r.key in out) (out as Record<string, string>)[r.key] = r.value;
  }
  // Anciennes versions : le contact était uniquement un numéro de téléphone.
  const legacyPhone = rows.find((r) => r.key === 'contactPhone')?.value;
  if (legacyPhone && !rows.some((r) => r.key === 'contactValue')) {
    out.contactType = 'phone';
    out.contactValue = legacyPhone;
  }
  return out;
}

export async function saveSettings(db: SQLiteDatabase, s: Partial<Settings>) {
  await db.withTransactionAsync(async () => {
    for (const [k, v] of Object.entries(s)) {
      await db.runAsync(
        'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
        k, String(v ?? ''),
      );
    }
  });
  notifyChange();
}
