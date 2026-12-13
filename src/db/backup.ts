import type { SQLiteDatabase } from 'expo-sqlite';

import type { AddictionRow, BackupData, JournalRow, ReasonRow, SettingRow, StreakDbRow } from '@/lib/backup';
import { notifyChange } from './events';

/** Lit toutes les données de l'appareil. */
export async function readAll(db: SQLiteDatabase): Promise<BackupData> {
  return {
    addictions: await db.getAllAsync<AddictionRow>(
      'SELECT id, name, kind, color, daily_cost, units_per_day, unit_label, minutes_per_day, position, created_at FROM addictions ORDER BY id',
    ),
    streaks: await db.getAllAsync<StreakDbRow>(
      'SELECT id, addiction_id, started_at, ended_at, relapse_note, celebrated FROM streaks ORDER BY id',
    ),
    journal: await db.getAllAsync<JournalRow>(
      'SELECT id, created_at, addiction_id, mood, craving, triggers, note FROM journal ORDER BY id',
    ),
    reasons: await db.getAllAsync<ReasonRow>('SELECT id, text, created_at FROM reasons ORDER BY id'),
    settings: await db.getAllAsync<SettingRow>('SELECT key, value FROM settings ORDER BY key'),
  };
}

const CLEAR_ALL = 'DELETE FROM streaks; DELETE FROM journal; DELETE FROM reasons; DELETE FROM addictions; DELETE FROM settings;';

/** Remplace toutes les données de l'appareil par celles de la sauvegarde (tout ou rien). */
export async function replaceAll(db: SQLiteDatabase, data: BackupData): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.execAsync(CLEAR_ALL);
    for (const a of data.addictions) {
      await db.runAsync(
        `INSERT INTO addictions (id, name, kind, color, daily_cost, units_per_day, unit_label, minutes_per_day, position, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        a.id, a.name, a.kind, a.color, a.daily_cost, a.units_per_day, a.unit_label, a.minutes_per_day, a.position, a.created_at,
      );
    }
    for (const s of data.streaks) {
      await db.runAsync(
        'INSERT INTO streaks (id, addiction_id, started_at, ended_at, relapse_note, celebrated) VALUES (?, ?, ?, ?, ?, ?)',
        s.id, s.addiction_id, s.started_at, s.ended_at, s.relapse_note, s.celebrated,
      );
    }
    for (const j of data.journal) {
      await db.runAsync(
        'INSERT INTO journal (id, created_at, addiction_id, mood, craving, triggers, note) VALUES (?, ?, ?, ?, ?, ?, ?)',
        j.id, j.created_at, j.addiction_id, j.mood, j.craving, j.triggers, j.note,
      );
    }
    for (const r of data.reasons) {
      await db.runAsync('INSERT INTO reasons (id, text, created_at) VALUES (?, ?, ?)', r.id, r.text, r.created_at);
    }
    for (const s of data.settings) {
      await db.runAsync('INSERT INTO settings (key, value) VALUES (?, ?)', s.key, s.value);
    }
  });
  notifyChange();
}

/** Efface toutes les données de l'appareil. */
export async function wipeAll(db: SQLiteDatabase): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.execAsync(CLEAR_ALL);
  });
  notifyChange();
}
