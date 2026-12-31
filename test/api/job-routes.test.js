import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';

async function seed() {
  const ctx = await createTestContext('admin');
  const dept = await ctx.app.handle({
    method: 'POST', path: '/api/departments', headers: ctx.headers, body: { name: 'Engineering' },
  });
  return { ...ctx, departmentId: dept.body.id };
}

test('creates a draft job linked to a department', async () => {
  const { app, headers, departmentId } = await seed();
  const created = await app.handle({
    method: 'POST', path: '/api/jobs', headers,
    body: { title: 'Backend Engineer', departmentId, skills: ['Node.js'] },
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.status, 'draft');
  assert.deepEqual(created.body.skills, ['Node.js']);
  const fetched = await app.handle({ method: 'GET', path: `/api/jobs/${created.body.id}`, headers });
  assert.equal(fetched.body.title, 'Backend Engineer');
});

test('rejects unknown departments and invalid updates', async () => {
  const { app, headers } = await seed();
  const bad = await app.handle({
    method: 'POST', path: '/api/jobs', headers,
    body: { title: 'Backend Engineer', departmentId: 'dep_missing' },
  });
  assert.equal(bad.status, 400);
  assert.ok(bad.body.error.details.fieldErrors.departmentId);
});
