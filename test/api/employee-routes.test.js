import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';
import { seedEmployee } from '../employee-helpers.js';

test('creates, reads and updates employee records', async () => {
  const { app, headers } = await createTestContext('admin');
  const { dept, employee } = await seedEmployee(app, headers);
  assert.equal(employee.status, 'active');
  assert.equal(employee.departmentId, dept.id);
  const updated = await app.handle({
    method: 'PATCH', path: `/api/employees/${employee.id}`, headers,
    body: { version: employee.version, jobTitle: 'Staff Engineer' },
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.jobTitle, 'Staff Engineer');
  assert.equal(updated.body.version, 2);
  const stale = await app.handle({
    method: 'PATCH', path: `/api/employees/${employee.id}`, headers,
    body: { version: employee.version, jobTitle: 'Principal Engineer' },
  });
  assert.equal(stale.status, 409);
});

test('rejects duplicate employee emails and invalid departments', async () => {
  const { app, headers } = await createTestContext('admin');
  await seedEmployee(app, headers, { email: 'unique@example.com' });
  const duplicate = await app.handle({
    method: 'POST', path: '/api/employees', headers,
    body: { fullName: 'Other Person', email: 'unique@example.com', departmentId: 'dep_missing', jobTitle: 'Analyst', startDate: '2026-02-01' },
  });
  assert.equal(duplicate.status, 409);
  const badDept = await app.handle({
    method: 'POST', path: '/api/employees', headers,
    body: { fullName: 'Other Person', email: 'other@example.com', departmentId: 'dep_missing', jobTitle: 'Analyst', startDate: '2026-02-01' },
  });
  assert.equal(badDept.status, 404);
});
