import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';
import { seedEmployee } from '../employee-helpers.js';

test('tracks onboarding checklist completion', async () => {
  const { app, headers } = await createTestContext('admin');
  const { employee } = await seedEmployee(app, headers, { status: 'onboarding' });
  const initial = await app.handle({ method: 'GET', path: `/api/employees/${employee.id}/onboarding`, headers });
  assert.equal(initial.body.completed, 0);
  assert.equal(initial.body.total, 5);
  const done = await app.handle({
    method: 'PATCH', path: `/api/employees/${employee.id}/onboarding/tasks`, headers,
    body: { key: 'it_account', done: true },
  });
  assert.equal(done.body.completed, 1);
  const bad = await app.handle({
    method: 'PATCH', path: `/api/employees/${employee.id}/onboarding/tasks`, headers,
    body: { key: 'unknown_task' },
  });
  assert.equal(bad.status, 400);
  const summary = await app.handle({ method: 'GET', path: '/api/onboarding/summary', headers });
  assert.equal(summary.body.items[0].completed, 1);
});
