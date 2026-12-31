import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';

test('creates, lists and updates departments', async () => {
  const { app, headers } = await createTestContext('admin');
  const created = await app.handle({
    method: 'POST', path: '/api/departments', headers,
    body: { name: 'Engineering', code: 'eng', description: 'Builds the platform' },
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.code, 'ENG');

  const list = await app.handle({ method: 'GET', path: '/api/departments', headers });
  assert.equal(list.body.items.length, 1);

  const updated = await app.handle({
    method: 'PATCH', path: `/api/departments/${created.body.id}`, headers,
    body: { version: created.body.version, name: 'Platform Engineering' },
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.version, 2);
});

test('rejects duplicates and unauthorized writes', async () => {
  const { app, headers } = await createTestContext('admin');
  await app.handle({ method: 'POST', path: '/api/departments', headers, body: { name: 'Engineering' } });
  const dup = await app.handle({ method: 'POST', path: '/api/departments', headers, body: { name: 'engineering' } });
  assert.equal(dup.status, 409);
  const recruiter = await createTestContext('recruiter');
  const forbidden = await recruiter.app.handle({
    method: 'POST', path: '/api/departments', headers: recruiter.headers, body: { name: 'Sales' }
  });
  assert.equal(forbidden.status, 403);
});
