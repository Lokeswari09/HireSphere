import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';
import { seedEmployee } from '../employee-helpers.js';

test('stores and validates employee contact and emergency details', async () => {
  const { app, headers } = await createTestContext('admin');
  const { employee } = await seedEmployee(app, headers);
  const initial = await app.handle({ method: 'GET', path: `/api/employees/${employee.id}/contact`, headers });
  assert.equal(initial.body.phone, '');
  const saved = await app.handle({
    method: 'PATCH', path: `/api/employees/${employee.id}/contact`, headers,
    body: {
      phone: '+1-555-0100',
      address: '123 Main St',
      emergencyContact: { name: 'Grace Hopper', phone: '+1-555-0199', relationship: 'Partner' },
    },
  });
  assert.equal(saved.status, 200);
  assert.equal(saved.body.emergencyContact.name, 'Grace Hopper');
  const bad = await app.handle({
    method: 'PATCH', path: `/api/employees/${employee.id}/contact`, headers,
    body: { emergencyContact: { name: 'X', phone: '123' } },
  });
  assert.equal(bad.status, 400);
});
