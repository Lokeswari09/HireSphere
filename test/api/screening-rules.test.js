import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';
import { seedScreening } from '../screening-helpers.js';

test('saves and retrieves per-job screening rules', async () => {
  const { app, headers } = await createTestContext('admin');
  const { job } = await seedScreening(app, headers);
  const initial = await app.handle({ method: 'GET', path: `/api/jobs/${job.id}/screening-rules`, headers });
  assert.equal(initial.body.minScore, 50);
  const saved = await app.handle({
    method: 'PUT', path: `/api/jobs/${job.id}/screening-rules`, headers,
    body: { minScore: 75, requiredSkills: ['Node.js', 'TypeScript'], bonusSkills: ['Docker'] },
  });
  assert.equal(saved.status, 200);
  assert.equal(saved.body.minScore, 75);
  assert.equal(saved.body.version, 1);
  const invalid = await app.handle({
    method: 'PUT', path: `/api/jobs/${job.id}/screening-rules`, headers, body: { minScore: 120 },
  });
  assert.equal(invalid.status, 400);
});
