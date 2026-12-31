import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';

test('creates, retrieves and updates candidates', async () => {
  const { app, headers } = await createTestContext('admin');
  const created = await app.handle({
    method: 'POST', path: '/api/candidates', headers,
    body: { fullName: 'Ada Lovelace', email: 'ADA@Example.com', source: 'referral' },
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.email, 'ada@example.com');
  const updated = await app.handle({
    method: 'PATCH', path: `/api/candidates/${created.body.id}`, headers,
    body: { version: created.body.version, location: 'London' },
  });
  assert.equal(updated.body.location, 'London');
  assert.equal(updated.body.version, 2);
});

test('rejects duplicate emails and invalid roles', async () => {
  const { app, headers } = await createTestContext('recruiter');
  await app.handle({ method: 'POST', path: '/api/candidates', headers, body: { fullName: 'Ada', email: 'ada@example.com' } });
  const dup = await app.handle({ method: 'POST', path: '/api/candidates', headers, body: { fullName: 'Ada 2', email: 'ADA@example.com' } });
  assert.equal(dup.status, 409);
  const employee = await createTestContext('employee');
  const forbidden = await employee.app.handle({
    method: 'POST', path: '/api/candidates', headers: employee.headers,
    body: { fullName: 'Bob', email: 'bob@example.com' },
  });
  assert.equal(forbidden.status, 403);
});
