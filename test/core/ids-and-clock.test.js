import test from 'node:test';
import assert from 'node:assert/strict';
import { createId, createToken } from '../../src/core/ids.js';
import { createClock } from '../../src/core/clock.js';

test('creates unique prefixed ids', () => {
  const a = createId('job');
  const b = createId('job');
  assert.match(a, /^job_[0-9a-f]{32}$/);
  assert.notEqual(a, b);
  assert.equal(createToken().length, 32);
});

test('supports deterministic time and controlled advancement', () => {
  const clock = createClock('2026-01-01T00:00:00.000Z');
  assert.equal(clock.iso(), '2026-01-01T00:00:00.000Z');
  clock.advanceMilliseconds(60_000);
  assert.equal(clock.iso(), '2026-01-01T00:01:00.000Z');
  const snapshot = clock.now();
  snapshot.setFullYear(1999);
  assert.equal(clock.iso(), '2026-01-01T00:01:00.000Z');
});
