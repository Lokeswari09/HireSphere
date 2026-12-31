import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';
import { seedInterview } from '../interview-helpers.js';

test('aggregates interview feedback into a hiring recommendation', async () => {
  const { app, headers } = await createTestContext('admin');
  const { application, interview } = await seedInterview(app, headers);
  const pending = await app.handle({ method: 'GET', path: `/api/applications/${application.id}/interview-summary`, headers });
  assert.equal(pending.body.recommendation, 'pending');
  await app.handle({ method: 'POST', path: `/api/interviews/${interview.id}/status`, headers, body: { status: 'completed' } });
  await app.handle({ method: 'POST', path: `/api/interviews/${interview.id}/feedback`, headers,
    body: { technical: 5, communication: 5, problemSolving: 4, comment: 'Excellent' } });
  const summary = await app.handle({ method: 'GET', path: `/api/applications/${application.id}/interview-summary`, headers });
  assert.equal(summary.body.feedbackCount, 1);
  assert.equal(summary.body.recommendation, 'strong_hire');
});
