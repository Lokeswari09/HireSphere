import test from 'node:test';
import assert from 'node:assert/strict';
import { createApplication } from '../../src/app.js';

test('allows configured origins and sets Vary header', async () => {
  const app = createApplication({ env: { NODE_ENV: 'test', CORS_ORIGINS: 'https://app.example' } });
  const res = await app.handle({
    method: 'POST', path: '/api/auth/login', headers: { origin: 'https://app.example' }, body: {},
  });
  assert.equal(res.headers['access-control-allow-origin'], 'https://app.example');
  assert.equal(res.headers.vary, 'Origin');
  assert.equal(res.headers['access-control-allow-credentials'], 'true');
});

test('omits CORS headers for untrusted origins', async () => {
  const app = createApplication({ env: { NODE_ENV: 'test', CORS_ORIGINS: 'https://app.example' } });
  const res = await app.handle({
    method: 'POST', path: '/api/auth/login', headers: { origin: 'https://evil.example' }, body: {},
  });
  assert.equal(res.headers['access-control-allow-origin'], undefined);
});

test('answers OPTIONS preflight requests without authentication', async () => {
  const app = createApplication({ env: { NODE_ENV: 'test' } });
  const res = await app.handle({
    method: 'OPTIONS', path: '/api/jobs', headers: { origin: 'http://localhost:5173' },
  });
  assert.equal(res.status, 204);
  assert.match(res.headers['access-control-allow-methods'], /PATCH/);
});
