import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';
import { seedEmployee } from '../employee-helpers.js';

test('records compensation revisions with role protection', async () => {
  const { app, headers } = await createTestContext('admin');
  const { employee } = await seedEmployee(app, headers);
  const first = await app.handle({
    method: 'POST', path: `/api/employees/${employee.id}/compensation`, headers,
    body: { amount: 120000, currency: 'USD', effectiveDate: '2026-01-15', reason: 'Hire' },
  });
  assert.equal(first.status, 201);
  const second = await app.handle({
    method: 'POST', path: `/api/employees/${employee.id}/compensation`, headers,
    body: { amount: 135000, currency: 'USD', effectiveDate: '2026-07-01', reason: 'Merit increase' },
  });
  assert.equal(second.status, 201);
  const history = await app.handle({ method: 'GET', path: `/api/employees/${employee.id}/compensation`, headers });
  assert.equal(history.body.items.length, 2);
  assert.equal(history.body.current.amount, 135000);
  const invalid = await app.handle({
    method: 'POST', path: `/api/employees/${employee.id}/compensation`, headers,
    body: { amount: -5, currency: 'us', effectiveDate: 'nope' },
  });
  assert.equal(invalid.status, 400);
  const recruiter = await app.handle({
    method: 'POST', path: '/api/auth/register',
    body: { name: 'Recruiter', email: 'comp-recruiter@example.com', password: 'strong-password-1', role: 'recruiter' },
  });
  const forbidden = await app.handle({
    method: 'GET', path: `/api/employees/${employee.id}/compensation`,
    headers: { authorization: `Bearer ${recruiter.body.token}` },
  });
  assert.equal(forbidden.status, 403);
});
