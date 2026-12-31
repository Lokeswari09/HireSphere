import test from 'node:test';
import assert from 'node:assert/strict';
import { createApplication } from '../../src/app.js';

test('applies defensive headers to API responses', async () => {
  const app = createApplication({ env: { NODE_ENV: 'test' } });
  const res = await app.handle({ method: 'POST', path: '/api/auth/login', body: {} });
  assert.equal(res.headers['x-content-type-options'], 'nosniff');
  assert.equal(res.headers['x-frame-options'], 'DENY');
  assert.equal(res.headers['referrer-policy'], 'no-referrer');
  assert.equal(res.headers['cache-control'], 'no-store');
  assert.equal(res.headers['strict-transport-security'], undefined);
});

test('enables HSTS in production', async () => {
  const app = createApplication({ env: { NODE_ENV: 'production', SESSION_SECRET: 'a'.repeat(40) } });
  const res = await app.handle({ method: 'POST', path: '/api/auth/login', body: {} });
  assert.match(res.headers['strict-transport-security'], /max-age=31536000/);
});
