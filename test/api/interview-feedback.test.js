import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';
import { seedInterview } from '../interview-helpers.js';

test('accepts structured feedback only for completed interviews', async () => {
  const { app, headers } = await createTestContext('admin');
  const { interview } = await seedInterview(app, headers);
  const payload = { technical: 5, communication: 4, problemSolving: 4, comment: 'Strong design skills' };
  const premature = await app.handle({ method: 'POST', path: `/api/interviews/${interview.id}/feedback`, headers, body: payload });
  assert.equal(premature.status, 400);
  await app.handle({ method: 'POST', path: `/api/interviews/${interview.id}/status`, headers, body: { status: 'completed' } });
  const saved = await app.handle({ method: 'POST', path: `/api/interviews/${interview.id}/feedback`, headers, body: payload });
  assert.equal(saved.status, 201);
  assert.equal(saved.body.average, 4.33);
  const duplicate = await app.handle({ method: 'POST', path: `/api/interviews/${interview.id}/feedback`, headers, body: payload });
  assert.equal(duplicate.status, 409);
  const badRating = await app.handle({ method: 'POST', path: `/api/interviews/${interview.id}/feedback`, headers,
    body: { ...payload, technical: 9 } });
  assert.equal(badRating.status, 400);
});
