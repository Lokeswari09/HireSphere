import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';

test('enforces job publish and close transitions', async () => {
  const { app, headers } = await createTestContext('admin');
  const dept = await app.handle({ method: 'POST', path: '/api/departments', headers, body: { name: 'Engineering' } });
  const created = await app.handle({
    method: 'POST', path: '/api/jobs', headers,
    body: { title: 'Platform Engineer', departmentId: dept.body.id },
  });
  const id = created.body.id;
  const illegal = await app.handle({ method: 'POST', path: `/api/jobs/${id}/close`, headers });
  assert.equal(illegal.status, 400);
  const published = await app.handle({ method: 'POST', path: `/api/jobs/${id}/publish`, headers });
  assert.equal(published.status, 200);
  assert.equal(published.body.status, 'published');
  assert.ok(published.body.postedAt);
  const closed = await app.handle({ method: 'POST', path: `/api/jobs/${id}/close`, headers });
  assert.equal(closed.body.status, 'closed');
  assert.ok(closed.body.closedAt);
});
