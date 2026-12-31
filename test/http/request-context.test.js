import test from 'node:test';
import assert from 'node:assert/strict';
import { createApplication } from '../../src/app.js';
import { createClock } from '../../src/core/clock.js';
import { createLogger } from '../../src/core/logger.js';

test('adds response timing and structured access logs', async () => {
  const lines = [];
  const clock = createClock('2026-01-01T00:00:00.000Z');
  const app = createApplication({
    env: { NODE_ENV: 'test' },
    clock,
    logger: createLogger({ sink: (line) => lines.push(JSON.parse(line)) }),
  });
  const res = await app.handle({ method: 'POST', path: '/api/auth/login', body: {} });
  assert.equal(res.headers['x-response-time-ms'], '0');
  assert.ok(res.headers['x-request-id']);
  const access = lines.find((entry) => entry.message === 'http request');
  assert.equal(access.method, 'POST');
  assert.equal(access.path, '/api/auth/login');
  assert.equal(access.status, 401);
});
