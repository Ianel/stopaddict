import assert from 'node:assert/strict';
import { test } from 'node:test';

import { BackupError, backupFileName, parseBackup, parseCsv, serializeBackup, toCsv, type BackupData } from './backup.ts';

const DATA: BackupData = {
  addictions: [
    { id: 3, name: 'Tabac, "roulé"', kind: 'tobacco', color: '#1F5C55', daily_cost: 12.5, units_per_day: 20, unit_label: 'cig.', minutes_per_day: 0, position: 0, created_at: 1700000000000 },
  ],
  streaks: [
    { id: 1, addiction_id: 3, started_at: 1700000000000, ended_at: 1700500000000, relapse_note: 'soirée\nentre amis', celebrated: 2 },
    { id: 2, addiction_id: 3, started_at: 1700500000000, ended_at: null, relapse_note: null, celebrated: -1 },
  ],
  journal: [{ id: 7, created_at: 1700600000000, addiction_id: 3, mood: 4, craving: 6, triggers: '["stress","party"]', note: 'ça va; mieux' }],
  reasons: [{ id: 1, text: 'Mes enfants', created_at: 1700000000000 }],
  settings: [
    { key: 'displayName', value: 'Léa' },
    { key: 'currency', value: '€' },
  ],
};

test('CSV : aller-retour avec virgules, guillemets et retours à la ligne', () => {
  const rows = [['a', 'b,c', 'd"e'], ['x\ny', '', ' z ']];
  assert.deepEqual(parseCsv(toCsv(rows)), rows);
});

test('CSV : séparateur point-virgule (Excel en français)', () => {
  assert.deepEqual(parseCsv('type;key;value\r\nmeta;format;stopaddict\r\n'), [
    ['type', 'key', 'value'],
    ['meta', 'format', 'stopaddict'],
  ]);
});

test('sauvegarde : export puis import redonne les mêmes données', () => {
  assert.deepEqual(parseBackup(serializeBackup(DATA, 1700700000000)), DATA);
});

test('sauvegarde : refuse un fichier qui n’en est pas une', () => {
  assert.throws(() => parseBackup('nom,prix\npain,1\n'), (e: unknown) => e instanceof BackupError && e.code === 'notBackup');
  assert.throws(() => parseBackup(''), (e: unknown) => e instanceof BackupError && e.code === 'notBackup');
});

test('sauvegarde : refuse une version plus récente', () => {
  const csv = serializeBackup(DATA, 0).replace('version,1', 'version,99');
  assert.ok(csv.includes('version,99'));
  assert.throws(() => parseBackup(csv), (e: unknown) => e instanceof BackupError && e.code === 'newerVersion');
});

test('sauvegarde : ignore les séries orphelines, détache le journal orphelin', () => {
  const data: BackupData = {
    ...DATA,
    streaks: [...DATA.streaks, { id: 9, addiction_id: 99, started_at: 1, ended_at: null, relapse_note: null, celebrated: -1 }],
    journal: [{ ...DATA.journal[0], addiction_id: 99 }],
  };
  const back = parseBackup(serializeBackup(data, 0));
  assert.equal(back.streaks.length, 2);
  assert.equal(back.journal[0].addiction_id, null);
});

test('sauvegarde : un nombre illisible rend le fichier invalide', () => {
  const csv = serializeBackup(DATA, 0).replace('1700000000000', 'abc');
  assert.throws(() => parseBackup(csv), (e: unknown) => e instanceof BackupError && e.code === 'invalid');
});

test('nom de fichier daté', () => {
  assert.equal(backupFileName(new Date(2026, 11, 3).getTime()), 'stopaddict-2026-12-03.csv');
});
