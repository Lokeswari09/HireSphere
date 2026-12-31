import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';
import { seedEmployee } from '../employee-helpers.js';

test('submits, approves and tracks leave balances with overlap protection', async () => {
  const { app, headers } = await createTestContext('admin');
  const { employee } = await seedEmployee(app, headers);
  const first = await app.handle({
    method: 'POST', path: `/api/employees/${employee.id}/leave`, headers,
    body: { startDate: '2027-03-01', endDate: '2027-03-05', type: 'vacation' },
  });
  assert.equal(first.status, 201);
  assert.equal(first.body.days, 5);
  const overlap = await app.handle({
    method: 'POST', path: `/api/employees/${employee.id}/leave`, headers,
    body: { startDate: '2027-03-04', endDate: '2027-03-06' },
  });
  assert.equal(overlap.status, 409);
  const pending = await app.handle({ method: 'GET', path: `/api/leave/balance/${employee.id}`, headers });
  assert.equal(pending.body.available, 15);
  const approved = await app.handle({
    method: 'POST', path: `/api/leave/${first.body.id}/decision`, headers, body: { decision: 'approved' },
  });
  assert.equal(approved.body.status, 'approved');
  const balance = await app.handle({ method: 'GET', path: `/api/leave/balance/${employee.id}`, headers });
  assert.equal(balance.body.used, 5);
  assert.equal(balance.body.pending, 0);
  const excessive = await app.handle({
    method: 'POST', path: `/api/employees/${employee.id}/leave`, headers,
    body: { startDate: '2027-04-01', endDate: '2027-05-10' },
  });
  assert.equal(excessive.status, 400);
});
