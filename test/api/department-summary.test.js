import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';

test('summarizes headcount and open roles per department', async () => {
  const { app, headers } = await createTestContext('admin');
  const eng = await app.handle({ method: 'POST', path: '/api/departments', headers, body: { name: 'Engineering' } });
  const job = await app.handle({
    method: 'POST', path: '/api/jobs', headers,
    body: { title: 'Backend Engineer', departmentId: eng.body.id },
  });
  await app.handle({ method: 'POST', path: `/api/jobs/${job.body.id}/publish`, headers });
  app.context.store.collection('employees').insert({
    departmentId: eng.body.id, status: 'active', name: 'Ada',
  }, 'emp_1');

  const summary = await app.handle({ method: 'GET', path: '/api/departments/summary', headers });
  assert.equal(summary.status, 200);
  assert.equal(summary.body.items[0].headcount, 1);
  assert.equal(summary.body.items[0].openRoles, 1);
  assert.equal(summary.body.items[0].draftRoles, 0);
});
