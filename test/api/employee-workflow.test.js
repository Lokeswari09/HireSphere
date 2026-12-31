import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';
import { seedEmployee } from '../employee-helpers.js';

test('enforces employee lifecycle transitions and records events', async () => {
  const { app, headers } = await createTestContext('admin');
  const { employee } = await seedEmployee(app, headers, { status: 'onboarding' });
  const invalid = await app.handle({
    method: 'POST', path: `/api/employees/${employee.id}/status`, headers, body: { status: 'on_leave' },
  });
  assert.equal(invalid.status, 400);
  const activated = await app.handle({
    method: 'POST', path: `/api/employees/${employee.id}/status`, headers,
    body: { status: 'active', note: 'Completed onboarding' },
  });
  assert.equal(activated.status, 200);
  assert.equal(activated.body.status, 'active');
  const terminated = await app.handle({
    method: 'POST', path: `/api/employees/${employee.id}/status`, headers, body: { status: 'terminated' },
  });
  assert.equal(terminated.status, 200);
  const after = await app.handle({
    method: 'POST', path: `/api/employees/${employee.id}/status`, headers, body: { status: 'active' },
  });
  assert.equal(after.status, 400);
  const events = await app.handle({ method: 'GET', path: `/api/employees/${employee.id}/events`, headers });
  assert.equal(events.body.items.length, 2);
  assert.equal(events.body.items[0].from, 'onboarding');
});
