import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';
import { seedEmployee } from '../employee-helpers.js';

test('records cycle-based performance reviews and computes average rating', async () => {
  const { app, headers } = await createTestContext('admin');
  const { employee } = await seedEmployee(app, headers);
  const first = await app.handle({
    method: 'POST', path: `/api/employees/${employee.id}/reviews`, headers,
    body: { cycle: '2026-H1', rating: 4, goals: ['Ship API'], summary: 'Strong delivery' },
  });
  assert.equal(first.status, 201);
  const duplicate = await app.handle({
    method: 'POST', path: `/api/employees/${employee.id}/reviews`, headers,
    body: { cycle: '2026-H1', rating: 5 },
  });
  assert.equal(duplicate.status, 400);
  const second = await app.handle({
    method: 'POST', path: `/api/employees/${employee.id}/reviews`, headers,
    body: { cycle: '2026-H2', rating: 5 },
  });
  assert.equal(second.status, 201);
  const summary = await app.handle({ method: 'GET', path: `/api/employees/${employee.id}/performance`, headers });
  assert.equal(summary.body.reviews, 2);
  assert.equal(summary.body.averageRating, 4.5);
  const bad = await app.handle({
    method: 'POST', path: `/api/employees/${employee.id}/reviews`, headers,
    body: { cycle: '2027-H1', rating: 9 },
  });
  assert.equal(bad.status, 400);
});
