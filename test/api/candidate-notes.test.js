import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';

test('records and lists candidate notes with author attribution', async () => {
  const { app, headers } = await createTestContext('recruiter');
  const created = await app.handle({
    method: 'POST', path: '/api/candidates', headers,
    body: { fullName: 'Alan Turing', email: 'alan@example.com' },
  });
  const note = await app.handle({
    method: 'POST', path: `/api/candidates/${created.body.id}/notes`, headers,
    body: { body: 'Strong systems background' },
  });
  assert.equal(note.status, 201);
  assert.ok(note.body.authorId);
  const list = await app.handle({ method: 'GET', path: `/api/candidates/${created.body.id}/notes`, headers });
  assert.equal(list.body.items.length, 1);
  assert.equal(list.body.items[0].body, 'Strong systems background');
  const bad = await app.handle({
    method: 'POST', path: `/api/candidates/${created.body.id}/notes`, headers, body: { body: '' },
  });
  assert.equal(bad.status, 400);
});
