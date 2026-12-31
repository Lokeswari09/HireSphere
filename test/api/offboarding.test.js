import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';
import { seedEmployee } from '../employee-helpers.js';
import { OFFBOARDING_TASKS } from '../../src/services/offboarding-service.js';

test('runs an offboarding checklist to completion', async () => {
  const { app, headers } = await createTestContext('admin');
  const { employee } = await seedEmployee(app, headers);
  const started = await app.handle({
    method: 'POST', path: `/api/employees/${employee.id}/offboarding`, headers,
    body: { lastDay: '2027-06-30', reason: 'Relocation' },
  });
  assert.equal(started.status, 200);
  assert.equal(started.body.status, 'in_progress');
  for (const key of OFFBOARDING_TASKS) {
    const res = await app.handle({
      method: 'PATCH', path: `/api/employees/${employee.id}/offboarding/tasks`, headers, body: { key },
    });
    assert.equal(res.status, 200);
  }
  const final = await app.handle({ method: 'GET', path: `/api/employees/${employee.id}/offboarding`, headers });
  assert.equal(final.body.completed, 5);
  assert.equal(final.body.status, 'complete');
  const summary = await app.handle({ method: 'GET', path: '/api/offboarding/summary', headers });
  assert.equal(summary.body.items[0].offboarding.status, 'complete');
});
