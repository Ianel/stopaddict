// Format de sauvegarde CSV pour changer d'appareil. Logique pure (sans base de données),
// testée avec `node --test`.
//
// Un seul fichier CSV : chaque ligne a un `type` (meta, addiction, streak, journal, reason,
// setting) et seules les colonnes utiles à ce type sont remplies.

export const BACKUP_FORMAT = 'stopaddict';
export const BACKUP_VERSION = 1;

export const COLUMNS = [
  'type',
  'id',
  'addiction_id',
  'name',
  'kind',
  'color',
  'daily_cost',
  'units_per_day',
  'unit_label',
  'minutes_per_day',
  'position',
  'created_at',
  'started_at',
  'ended_at',
  'relapse_note',
  'celebrated',
  'mood',
  'craving',
  'triggers',
  'note',
  'text',
  'key',
  'value',
] as const;

type Column = (typeof COLUMNS)[number];

export type AddictionRow = {
  id: number;
  name: string;
  kind: string;
  color: string;
  daily_cost: number;
  units_per_day: number;
  unit_label: string;
  minutes_per_day: number;
  position: number;
  created_at: number;
};
export type StreakDbRow = {
  id: number;
  addiction_id: number;
  started_at: number;
  ended_at: number | null;
  relapse_note: string | null;
  celebrated: number;
};
export type JournalRow = {
  id: number;
  created_at: number;
  addiction_id: number | null;
  mood: number;
  craving: number;
  triggers: string;
  note: string;
};
export type ReasonRow = { id: number; text: string; created_at: number };
export type SettingRow = { key: string; value: string };

export type BackupData = {
  addictions: AddictionRow[];
  streaks: StreakDbRow[];
  journal: JournalRow[];
  reasons: ReasonRow[];
  settings: SettingRow[];
};

/** Erreur de lecture d'un fichier de sauvegarde ; `code` sert à choisir le message affiché. */
export class BackupError extends Error {
  code: 'notBackup' | 'newerVersion' | 'invalid';
  constructor(code: 'notBackup' | 'newerVersion' | 'invalid') {
    super(code);
    this.code = code;
  }
}

// ---------- CSV ----------

function escapeCell(v: string): string {
  return /[",;\r\n]/.test(v) || /^\s|\s$/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}

/** Écrit un CSV (séparateur virgule, fins de ligne CRLF, BOM UTF-8 pour les accents dans Excel). */
export function toCsv(rows: string[][]): string {
  return '﻿' + rows.map((r) => r.map(escapeCell).join(',')).join('\r\n') + '\r\n';
}

/**
 * Lit un CSV (RFC 4180 : guillemets, guillemets doublés, retours à la ligne dans une cellule).
 * Accepte aussi le point-virgule, utilisé par Excel en français si le fichier a été réenregistré.
 */
export function parseCsv(input: string): string[][] {
  const text = input.replace(/^﻿/, '');
  const firstLine = text.slice(0, text.search(/\r?\n|$/));
  const sep = firstLine.includes(';') && !firstLine.includes(',') ? ';' : ',';

  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else quoted = false;
      } else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === sep) {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else cell += ch;
  }
  if (cell !== '' || row.length) {
    row.push(cell);
    rows.push(row);
  }
  // Ignore les lignes entièrement vides.
  return rows.filter((r) => r.some((c) => c.trim() !== ''));
}

// ---------- Sauvegarde ----------

type Line = Partial<Record<Column, string | number | null>>;

export function serializeBackup(data: BackupData, exportedAt: number): string {
  const lines: Line[] = [
    { type: 'meta', key: 'format', value: BACKUP_FORMAT },
    { type: 'meta', key: 'version', value: BACKUP_VERSION },
    { type: 'meta', key: 'exported_at', value: exportedAt },
    ...data.addictions.map((r) => ({ type: 'addiction', ...r })),
    ...data.streaks.map((r) => ({ type: 'streak', ...r })),
    ...data.journal.map((r) => ({ type: 'journal', ...r })),
    ...data.reasons.map((r) => ({ type: 'reason', ...r })),
    ...data.settings.map((r) => ({ type: 'setting', ...r })),
  ];
  const rows = lines.map((l) => COLUMNS.map((c) => (l[c] === null || l[c] === undefined ? '' : String(l[c]))));
  return toCsv([[...COLUMNS], ...rows]);
}

/** Lit et valide un fichier de sauvegarde. Lève une `BackupError` si le fichier n'est pas exploitable. */
export function parseBackup(text: string): BackupData {
  const [header, ...body] = parseCsv(text);
  if (!header || !header.includes('type')) throw new BackupError('notBackup');
  const idx = new Map(header.map((h, i) => [h.trim(), i]));
  const records = body.map((cells) => {
    const get = (c: Column) => {
      const i = idx.get(c);
      return i === undefined ? '' : (cells[i] ?? '');
    };
    return { type: get('type').trim(), get };
  });

  const meta = new Map(records.filter((r) => r.type === 'meta').map((r) => [r.get('key'), r.get('value')]));
  if (meta.get('format') !== BACKUP_FORMAT) throw new BackupError('notBackup');
  const version = Number(meta.get('version'));
  if (!Number.isFinite(version)) throw new BackupError('notBackup');
  if (version > BACKUP_VERSION) throw new BackupError('newerVersion');

  const int = (v: string) => {
    const n = Number(v);
    if (v.trim() === '' || !Number.isFinite(n)) throw new BackupError('invalid');
    return Math.round(n);
  };
  const num = (v: string) => {
    const n = Number(v);
    if (v.trim() === '' || !Number.isFinite(n)) throw new BackupError('invalid');
    return n;
  };
  const optInt = (v: string) => (v.trim() === '' ? null : int(v));
  const of = (type: string) => records.filter((r) => r.type === type);

  const addictions = of('addiction').map(({ get }) => ({
    id: int(get('id')),
    name: get('name'),
    kind: get('kind') || 'other',
    color: get('color'),
    daily_cost: num(get('daily_cost') || '0'),
    units_per_day: num(get('units_per_day') || '0'),
    unit_label: get('unit_label'),
    minutes_per_day: num(get('minutes_per_day') || '0'),
    position: int(get('position') || '0'),
    created_at: int(get('created_at')),
  }));
  const ids = new Set(addictions.map((a) => a.id));

  const streaks = of('streak')
    .map(({ get }) => ({
      id: int(get('id')),
      addiction_id: int(get('addiction_id')),
      started_at: int(get('started_at')),
      ended_at: optInt(get('ended_at')),
      relapse_note: get('relapse_note') || null,
      celebrated: int(get('celebrated') || '-1'),
    }))
    // Une série sans addiction correspondante ne pourrait pas être enregistrée.
    .filter((s) => ids.has(s.addiction_id));

  const journal = of('journal').map(({ get }) => {
    const addictionId = optInt(get('addiction_id'));
    return {
      id: int(get('id')),
      created_at: int(get('created_at')),
      addiction_id: addictionId !== null && ids.has(addictionId) ? addictionId : null,
      mood: int(get('mood')),
      craving: int(get('craving')),
      triggers: validTriggers(get('triggers')),
      note: get('note'),
    };
  });

  const reasons = of('reason').map(({ get }) => ({ id: int(get('id')), text: get('text'), created_at: int(get('created_at')) }));
  const settings = of('setting')
    .map(({ get }) => ({ key: get('key'), value: get('value') }))
    .filter((s) => s.key !== '');

  return { addictions, streaks, journal, reasons, settings };
}

function validTriggers(v: string): string {
  try {
    const arr: unknown = JSON.parse(v || '[]');
    return Array.isArray(arr) ? JSON.stringify(arr.filter((x) => typeof x === 'string')) : '[]';
  } catch {
    return '[]';
  }
}

/** Nom de fichier daté, ex. `stopaddict-2026-12-13.csv`. */
export function backupFileName(at: number): string {
  const d = new Date(at);
  const p = (n: number) => String(n).padStart(2, '0');
  return `stopaddict-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}.csv`;
}
