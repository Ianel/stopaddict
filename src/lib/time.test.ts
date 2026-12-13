import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  DAY,
  HOUR,
  breakdown,
  dayStatus,
  nextMilestone,
  reachedMilestoneIndex,
  startOfDay,
  streakStats,
  addDays,
} from './time.ts';

test('breakdown', () => {
  assert.deepEqual(breakdown(2 * DAY + 3 * HOUR + 61_000), { days: 2, hours: 3, minutes: 1, seconds: 1 });
  assert.deepEqual(breakdown(-5), { days: 0, hours: 0, minutes: 0, seconds: 0 });
});

test('paliers', () => {
  assert.equal(reachedMilestoneIndex(HOUR), -1);
  assert.equal(reachedMilestoneIndex(DAY), 0);
  assert.equal(reachedMilestoneIndex(47 * DAY), 3);
  const n = nextMilestone(47 * DAY);
  assert.equal(n.key, 'm3');
  assert.equal(n.remainingMs, 43 * DAY);
  assert.ok(n.progress > 0 && n.progress < 1);
  const y = nextMilestone(400 * DAY);
  assert.equal(y.key, 'years');
  assert.equal(y.years, 2);
});

test('séries : record et moyenne', () => {
  const now = 100 * DAY;
  const s = streakStats(
    [
      { id: 1, startedAt: 0, endedAt: 10 * DAY },
      { id: 2, startedAt: 10 * DAY, endedAt: 40 * DAY },
      { id: 3, startedAt: 40 * DAY, endedAt: null },
    ],
    now,
  );
  assert.equal(s.recordMs, 60 * DAY);
  assert.equal(s.averageMs, (100 * DAY) / 3);
  assert.equal(s.relapses, 2);
});

test('calendrier : jour clean, rechute, avant suivi', () => {
  const day0 = startOfDay(new Date(2026, 0, 10, 12).getTime());
  const relapseAt = addDays(day0, 3) + 5 * HOUR;
  const streaks = [
    { id: 1, startedAt: day0 + 8 * HOUR, endedAt: relapseAt },
    { id: 2, startedAt: relapseAt, endedAt: null },
  ];
  const now = addDays(day0, 5) + 10 * HOUR;
  assert.equal(dayStatus(addDays(day0, -1), streaks, now), 'none');
  assert.equal(dayStatus(day0, streaks, now), 'clean');
  assert.equal(dayStatus(addDays(day0, 3), streaks, now), 'relapse');
  assert.equal(dayStatus(addDays(day0, 5), streaks, now), 'clean');
  assert.equal(dayStatus(addDays(day0, 6), streaks, now), 'future');
});
