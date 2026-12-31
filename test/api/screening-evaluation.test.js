import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';
import { seedScreening } from '../screening-helpers.js';

test('evaluates an application against rules and persists the result', async () => {
  const { app, headers } = await createTestContext('admin');
  const { application, job } = await seedScreening(app, headers);
  await app.handle({
    method: 'PUT', path: `/api/jobs/${job.id}/screening-rules`, headers,
    body: { minScore: 60, requiredSkills: ['Node.js'] },
  });
  const evaluated = await app.handle({ method: 'POST', path: `/api/applications/${application.id}/screen`, headers });
  assert.equal(evaluated.status, 200);
  assert.equal(evaluated.body.decision, 'shortlist');
  assert.ok(evaluated.body.score >= 60);
  const fetched = await app.handle({ method: 'GET', path: `/api/applications/${application.id}/screening`, headers });
  assert.equal(fetched.body.score, evaluated.body.score);
  const strict = await app.handle({
    method: 'POST', path: `/api/applications/${application.id}/screen`, headers, body: { minScore: 99 },
  });
  assert.equal(strict.body.decision, 'reject');
});
