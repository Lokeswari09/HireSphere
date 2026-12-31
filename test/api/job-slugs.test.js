import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';

test('generates unique slugs and resolves them', async () => {
  const { app, headers } = await createTestContext('admin');
  const dept = await app.handle({ method: 'POST', path: '/api/departments', headers, body: { name: 'Engineering' } });
  const first = await app.handle({
    method: 'POST', path: '/api/jobs', headers,
    body: { title: 'Senior Node.js Engineer', departmentId: dept.body.id },
  });
  const second = await app.handle({
    method: 'POST', path: '/api/jobs', headers,
    body: { title: 'Senior Node.js Engineer', departmentId: dept.body.id },
  });
  assert.equal(first.body.slug, 'senior-node-js-engineer');
  assert.equal(second.body.slug, 'senior-node-js-engineer-2');
  const bySlug = await app.handle({ method: 'GET', path: '/api/jobs/slug/senior-node-js-engineer-2', headers });
  assert.equal(bySlug.body.id, second.body.id);
});
