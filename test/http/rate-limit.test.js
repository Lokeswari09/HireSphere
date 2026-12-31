import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../../src/http/app.js';
import { createRateLimitMiddleware } from '../../src/http/middleware/rate-limit.js';
import { createClock } from '../../src/core/clock.js';
import { loadConfig } from '../../src/core/config.js';
import { createLogger } from '../../src/core/logger.js';
import { createStore } from '../../src/storage/store.js';

function limitedApp(max, clock) {
  const app = createApp({
    context: {
      config: loadConfig({ NODE_ENV: 'test' }),
      clock,
      logger: createLogger({ sink: () => {} }),
      store: createStore({ clock }),
    },
    middleware: [createRateLimitMiddleware({ max, windowMs: 60_000, clock })],
  });
  app.get('/api/ping', () => ({ pong: true }));
  return app;
}

test('blocks requests beyond the limit and resets after the window', async () => {
  const clock = createClock('2026-01-01T00:00:00.000Z');
  const app = limitedApp(2, clock);
  assert.equal((await app.handle({ method: 'GET', path: '/api/ping' })).status, 200);
  assert.equal((await app.handle({ method: 'GET', path: '/api/ping' })).status, 200);
  const blocked = await app.handle({ method: 'GET', path: '/api/ping' });
  assert.equal(blocked.status, 429);
  assert.equal(blocked.body.error.code, 'RATE_LIMITED');
  assert.equal(blocked.headers['retry-after'], '60');
  clock.advanceMilliseconds(60_000);
  assert.equal((await app.handle({ method: 'GET', path: '/api/ping' })).status, 200);
});

test('tracks limits per client key', async () => {
  const clock = createClock('2026-01-01T00:00:00.000Z');
  const app = limitedApp(1, clock);
  assert.equal((await app.handle({ method: 'GET', path: '/api/ping', headers: { 'x-forwarded-for': '1.1.1.1' } })).status, 200);
  assert.equal((await app.handle({ method: 'GET', path: '/api/ping', headers: { 'x-forwarded-for': '1.1.1.1' } })).status, 429);
  assert.equal((await app.handle({ method: 'GET', path: '/api/ping', headers: { 'x-forwarded-for': '2.2.2.2' } })).status, 200);
});
