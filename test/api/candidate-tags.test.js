import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';

test('adds and removes normalized candidate tags', async () => {
  const { app, headers } = await createTestContext('admin');
  const created = await app.handle({
    method: 'POST', path: '/api/candidates', headers,
    body: { fullName: 'Grace Hopper', email: 'grace@example.com' },
  });
  const tagged = await app.handle({
    method: 'POST', path: `/api/candidates/${created.body.id}/tags`, headers,
    body: { tags: ['Node.js', 'node.js', 'Remote'] },
  });
  assert.equal(tagged.status, 200);
  assert.deepEqual(tagged.body.tags, ['node.js', 'remote']);
  const removed = await app.handle({
    method: 'DELETE', path: `/api/candidates/${created.body.id}/tags/remote`, headers,
  });
  assert.deepEqual(removed.body.tags, ['node.js']);
  const invalid = await app.handle({
    method: 'POST', path: `/api/candidates/${created.body.id}/tags`, headers, body: { tags: [] },
  });
  assert.equal(invalid.status, 400);
});
