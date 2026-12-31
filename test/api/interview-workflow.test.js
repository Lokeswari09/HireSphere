import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';
import { seedInterview } from '../interview-helpers.js';

test('enforces interview status transitions', async () => {
  const { app, headers } = await createTestContext('admin');
  const { interview } = await seedInterview(app, headers);
  const bad = await app.handle({ method: 'POST', path: `/api/interviews/${interview.id}/status`, headers,
    body: { status: 'archived' } });
  assert.equal(bad.status, 400);
  const completed = await app.handle({ method: 'POST', path: `/api/interviews/${interview.id}/status`, headers,
    body: { status: 'completed' } });
  assert.equal(completed.status, 200);
  assert.equal(completed.body.status, 'completed');
  const after = await app.handle({ method: 'POST', path: `/api/interviews/${interview.id}/status`, headers,
    body: { status: 'cancelled' } });
  assert.equal(after.status, 400);
});
