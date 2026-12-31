import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';

test('filters, sorts and paginates jobs', async () => {
  const { app, headers } = await createTestContext('admin');
  const dept = await app.handle({ method: 'POST', path: '/api/departments', headers, body: { name: 'Engineering' } });
  const departmentId = dept.body.id;
  for (const title of ['Frontend Engineer', 'Backend Engineer', 'Data Engineer']) {
    await app.handle({ method: 'POST', path: '/api/jobs', headers, body: { title, departmentId, skills: ['Node.js'] } });
  }
  const searched = await app.handle({ method: 'GET', path: '/api/jobs?q=backend&pageSize=10', headers });
  assert.equal(searched.body.total, 1);
  assert.equal(searched.body.items[0].title, 'Backend Engineer');

  const sorted = await app.handle({ method: 'GET', path: '/api/jobs?sort=title&order=asc&pageSize=2', headers });
  assert.equal(sorted.body.items.length, 2);
  assert.equal(sorted.body.items[0].title, 'Backend Engineer');
  assert.equal(sorted.body.totalPages, 2);
  assert.equal(sorted.body.hasMore, true);
});
