import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../../src/http/app.js';
import { loadConfig } from '../../src/core/config.js';
import { createClock } from '../../src/core/clock.js';
import { createLogger } from '../../src/core/logger.js';
import { createStore } from '../../src/storage/store.js';
import { created } from '../../src/http/app.js';
import { ConflictError } from '../../src/core/errors.js';

function makeApp() {
  const app = createApp({
    context: {
      config: loadConfig({ NODE_ENV: 'test' }),
      clock: createClock(),
      logger: createLogger({ sink: () => {} }),
      store: createStore(),
    },
  });
  app.get('/api/ping', () => ({ pong: true }));
  app.get('/api/items/:id', (ctx) => ({ id: ctx.params.id, q: ctx.query.q }));
  app.post('/api/items', (ctx) => created(ctx, { received: ctx.body }));
  app.get('/api/conflict', () => { throw new ConflictError('Already exists'); });
  return app;
}

test('routes requests with path params and query strings', async () => {
  const app = makeApp();
  const ok = await app.handle({ method: 'GET', path: '/api/ping' });
  assert.equal(ok.status, 200);
  assert.deepEqual(ok.body, { pong: true });
  assert.ok(ok.headers['x-request-id']);

  const item = await app.handle({ method: 'GET', path: '/api/items/job_1?q=eng' });
  assert.deepEqual(item.body, { id: 'job_1', q: 'eng' });
});

test('parses JSON bodies and returns 201 on creation', async () => {
  const app = makeApp();
  const res = await app.handle({ method: 'POST', path: '/api/items', body: { name: 'Ada' } });
  assert.equal(res.status, 201);
  assert.deepEqual(res.body, { received: { name: 'Ada' } });
});

test('returns structured 404, 400 and 409 envelopes', async () => {
  const app = makeApp();
  const missing = await app.handle({ method: 'GET', path: '/api/unknown' });
  assert.equal(missing.status, 404);
  assert.equal(missing.body.error.code, 'NOT_FOUND');

  const badJson = await app.handle({ method: 'POST', path: '/api/items', rawBody: '{broken' });
  assert.equal(badJson.status, 400);
  assert.equal(badJson.body.error.code, 'VALIDATION_ERROR');

  const conflict = await app.handle({ method: 'GET', path: '/api/conflict' });
  assert.equal(conflict.status, 409);
  assert.equal(conflict.body.error.message, 'Already exists');
});

test('serves real HTTP requests via listen()', async () => {
  const app = makeApp();
  const server = await app.listen(0);
  try {
    const response = await fetch(`http://127.0.0.1:${server.address().port}/api/ping`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { pong: true });
  } finally {
    server.close();
  }
});
