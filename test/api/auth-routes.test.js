import test from 'node:test';
import assert from 'node:assert/strict';
import { createApplication } from '../../src/app.js';

function app() {
  return createApplication({ env: { NODE_ENV: 'test' } });
}

test('registers and authenticates through HTTP endpoints', async () => {
  const server = app();
  const created = await server.handle({
    method: 'POST', path: '/api/auth/register',
    body: { name: 'Ada', email: 'ada@example.com', password: 'strong-password-1', role: 'admin' },
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.user.role, 'admin');

  const login = await server.handle({
    method: 'POST', path: '/api/auth/login',
    body: { email: 'ada@example.com', password: 'strong-password-1' },
  });
  assert.equal(login.status, 200);
  const token = login.body.token;

  const me = await server.handle({ method: 'GET', path: '/api/auth/me', headers: { authorization: `Bearer ${token}` } });
  assert.equal(me.status, 200);
  assert.equal(me.body.user.email, 'ada@example.com');
});

test('returns 401 for invalid login credentials', async () => {
  const server = app();
  const res = await server.handle({
    method: 'POST', path: '/api/auth/login',
    body: { email: 'nobody@example.com', password: 'strong-password-1' },
  });
  assert.equal(res.status, 401);
  assert.equal(res.body.error.code, 'UNAUTHORIZED');
});
