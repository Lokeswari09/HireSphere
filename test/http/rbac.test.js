import test from 'node:test';
import assert from 'node:assert/strict';
import { createApplication } from '../../src/app.js';
import { requireRoles } from '../../src/http/middleware/rbac.js';

async function createAdmin() {
  const app = createApplication({ env: { NODE_ENV: 'test' } });
  const res = await app.handle({
    method: 'POST', path: '/api/auth/register',
    body: { name: 'Ada', email: 'ada@example.com', password: 'strong-password-1', role: 'admin' },
  });
  return { app, token: res.body.token };
}

test('protects non-public routes and populates ctx.user', async () => {
  const { app, token } = await createAdmin();
  app.get('/api/private', (ctx) => ({ role: ctx.user.role }));
  const denied = await app.handle({ method: 'GET', path: '/api/private' });
  assert.equal(denied.status, 401);
  const allowed = await app.handle({ method: 'GET', path: '/api/private', headers: { authorization: `Bearer ${token}` } });
  assert.equal(allowed.status, 200);
  assert.equal(allowed.body.role, 'admin');
});

test('requireRoles enforces role membership', async () => {
  const { app, token } = await createAdmin();
  app.get('/api/recruiters', requireRoles('recruiter'), () => ({ ok: true }));
  const forbidden = await app.handle({ method: 'GET', path: '/api/recruiters', headers: { authorization: `Bearer ${token}` } });
  assert.equal(forbidden.status, 403);
  assert.equal(forbidden.body.error.code, 'FORBIDDEN');
  app.get('/api/admins', requireRoles('admin'), () => ({ ok: true }));
  const allowed = await app.handle({ method: 'GET', path: '/api/admins', headers: { authorization: `Bearer ${token}` } });
  assert.equal(allowed.status, 200);
});
