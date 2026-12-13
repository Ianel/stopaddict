import type { SQLiteDatabase } from 'expo-sqlite';

export const DATABASE_NAME = 'stopaddict.db';

/**
 * Migrations successives, indexées par `PRAGMA user_version`.
 * Ne jamais modifier une migration publiée : en ajouter une nouvelle.
 */
const MIGRATIONS: string[] = [
  `
  CREATE TABLE addictions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    kind TEXT NOT NULL,
    color TEXT NOT NULL,
    daily_cost REAL NOT NULL DEFAULT 0,
    units_per_day REAL NOT NULL DEFAULT 0,
    unit_label TEXT NOT NULL DEFAULT '',
    minutes_per_day REAL NOT NULL DEFAULT 0,
    position INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL
  );
  CREATE TABLE streaks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    addiction_id INTEGER NOT NULL REFERENCES addictions(id) ON DELETE CASCADE,
    started_at INTEGER NOT NULL,
    ended_at INTEGER,
    relapse_note TEXT,
    celebrated INTEGER NOT NULL DEFAULT -1
  );
  CREATE INDEX streaks_addiction ON streaks(addiction_id, started_at);
  CREATE TABLE journal (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at INTEGER NOT NULL,
    addiction_id INTEGER REFERENCES addictions(id) ON DELETE SET NULL,
    mood INTEGER NOT NULL,
    craving INTEGER NOT NULL,
    triggers TEXT NOT NULL DEFAULT '[]',
    note TEXT NOT NULL DEFAULT ''
  );
  CREATE INDEX journal_created ON journal(created_at);
  CREATE TABLE reasons (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    text TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );
  CREATE TABLE settings (
    key TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL
  );
  `,
];

export async function migrate(db: SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let version = row?.user_version ?? 0;
  while (version < MIGRATIONS.length) {
    const sql = MIGRATIONS[version];
    await db.withTransactionAsync(async () => {
      await db.execAsync(sql);
    });
    version += 1;
    await db.execAsync(`PRAGMA user_version = ${version}`);
  }
}
