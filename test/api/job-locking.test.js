import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';

test('rejects stale version updates and archives jobs', async () => {
  const { app, headers } = await createTestContext('admin');
  const dept = await app.handle({ method: 'POST', path: '/api/departments', headers, body: { name: 'Engineering' } });
  const created = await app.handle({
    method: 'POST', path: '/api/jobs', headers,
    body: { title: 'Backend Engineer', departmentId: dept.body.id },
  });
  const id = created.body.id;
  const first = await app.handle({
    method: 'PATCH', path: `/api/jobs/${id}`, headers,
    body: { version: 1, description: 'Updated' },
  });
  assert.equal(first.status, 200);
  const stale = await app.handle({
    method: 'PATCH', path: `/api/jobs/${id}`, headers,
    body: { version: 1, description: 'Stale' },
  });
  assert.equal(stale.status, 409);
  const archived = await app.handle({ method: 'DELETE', path: `/api/jobs/${id}`, headers, body: {} });
  assert.equal(archived.status, 204);
  const fetched = await app.handle({ method: 'GET', path: `/api/jobs/${id}`, headers });
  assert.equal(fetched.body.status, 'archived');
});
