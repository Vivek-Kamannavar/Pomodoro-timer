import test from 'node:test';
import assert from 'node:assert/strict';
import { upsertDailyHistoryEntry } from './analytics';

test('adds a new daily history entry when none exists for that date', () => {
  const history = [];

  const nextHistory = upsertDailyHistoryEntry(history, '2026-07-23', 1, 25);

  assert.equal(nextHistory.length, 1);
  assert.deepEqual(nextHistory[0], {
    id: '2026-07-23',
    date: '2026-07-23',
    completedPomodoros: 1,
    focusMinutes: 25,
  });
});

test('updates an existing daily history entry instead of duplicating it', () => {
  const history = [
    {
      id: '2026-07-23',
      date: '2026-07-23',
      completedPomodoros: 1,
      focusMinutes: 25,
    },
  ];

  const nextHistory = upsertDailyHistoryEntry(history, '2026-07-23', 1, 50);

  assert.equal(nextHistory.length, 1);
  assert.deepEqual(nextHistory[0], {
    id: '2026-07-23',
    date: '2026-07-23',
    completedPomodoros: 2,
    focusMinutes: 50,
  });
});
