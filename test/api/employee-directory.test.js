import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';
import { seedEmployee } from '../employee-helpers.js';

test('searches and paginates the employee directory', async () => {
  const { app, headers } = await createTestContext('admin');
  await seedEmployee(app, headers, { fullName: 'Ada Lovelace', jobTitle: 'Systems Architect', status: 'active' });
  await seedEmployee(app, headers, { fullName: 'Grace Hopper', jobTitle: 'Compiler Engineer', status: 'on_leave' });
  const all = await app.handle({ method: 'GET', path: '/api/employees/directory?pageSize=1', headers });
  assert.equal(all.status, 200);
  assert.equal(all.body.total, 2);
  assert.equal(all.body.items.length, 1);
  assert.equal(all.body.hasMore, true);
  const filtered = await app.handle({ method: 'GET', path: '/api/employees/directory?status=on_leave', headers });
  assert.equal(filtered.body.total, 1);
  assert.equal(filtered.body.items[0].fullName, 'Grace Hopper');
  const searched = await app.handle({ method: 'GET', path: '/api/employees/directory?q=architect', headers });
  assert.equal(searched.body.total, 1);
  assert.equal(searched.body.items[0].fullName, 'Ada Lovelace');
});
