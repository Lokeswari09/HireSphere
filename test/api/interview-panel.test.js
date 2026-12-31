import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';
import { seedInterview } from '../interview-helpers.js';

test('adds and removes interview panel members with conflict checks', async () => {
  const { app, headers } = await createTestContext('admin');
  const { interview } = await seedInterview(app, headers);
  const second = await app.handle({ method: 'POST', path: '/api/auth/register',
    body: { name: 'Panelist', email: 'panelist@example.com', password: 'strong-password-1', role: 'interviewer' } });
  const added = await app.handle({
    method: 'POST', path: `/api/interviews/${interview.id}/panel`, headers,
    body: { userId: second.body.user.id },
  });
  assert.equal(added.status, 200);
  assert.equal(added.body.panel.length, 2);
  const removed = await app.handle({
    method: 'DELETE', path: `/api/interviews/${interview.id}/panel/${second.body.user.id}`, headers,
  });
  assert.equal(removed.body.panel.length, 1);
  const bad = await app.handle({
    method: 'DELETE', path: `/api/interviews/${interview.id}/panel/${interview.interviewerId}`, headers,
  });
  assert.equal(bad.status, 400);
});
