import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';
import { seedInterview } from '../interview-helpers.js';

test('reports interview counts, average score and completion rate', async () => {
  const { app, headers } = await createTestContext('admin');
  const { job, interview } = await seedInterview(app, headers);
  await app.handle({ method: 'POST', path: `/api/interviews/${interview.id}/status`, headers, body: { status: 'completed' } });
  await app.handle({ method: 'POST', path: `/api/interviews/${interview.id}/feedback`, headers,
    body: { technical: 4, communication: 4, problemSolving: 4, comment: 'Solid' } });
  const res = await app.handle({ method: 'GET', path: `/api/jobs/${job.id}/interview-report`, headers });
  assert.equal(res.status, 200);
  assert.equal(res.body.interviews, 1);
  assert.equal(res.body.byStatus.completed, 1);
  assert.equal(res.body.completionRate, 1);
  assert.equal(res.body.averageScore, 4);
});
