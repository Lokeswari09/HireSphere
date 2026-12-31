import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';

test('ranks title matches above description-only matches', async () => {
  const { app, headers } = await createTestContext('admin');
  const dept = await app.handle({ method: 'POST', path: '/api/departments', headers, body: { name: 'Engineering' } });
  await app.handle({
    method: 'POST', path: '/api/jobs', headers,
    body: { title: 'Data Analyst', departmentId: dept.body.id, description: 'Works with Node.js' },
  });
  await app.handle({
    method: 'POST', path: '/api/jobs', headers,
    body: { title: 'Node.js Engineer', departmentId: dept.body.id, skills: ['Node.js'] },
  });
  const res = await app.handle({ method: 'GET', path: '/api/jobs/search?q=node.js', headers });
  assert.equal(res.status, 200);
  assert.equal(res.body.items[0].job.title, 'Node.js Engineer');
  assert.ok(res.body.items[0].score > res.body.items[1].score);
  const empty = await app.handle({ method: 'GET', path: '/api/jobs/search', headers });
  assert.equal(empty.body.items.length, 2);
});
