import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';
import { seedScreening } from '../screening-helpers.js';

test('re-screens with a new threshold and reports changed decisions', async () => {
  const { app, headers } = await createTestContext('admin');
  const { application, job } = await seedScreening(app, headers);
  await app.handle({ method: 'POST', path: `/api/jobs/${job.id}/screen-all`, headers });
  const res = await app.handle({
    method: 'POST', path: `/api/jobs/${job.id}/rescreen`, headers, body: { minScore: 100 },
  });
  assert.equal(res.status, 200);
  assert.equal(res.body.changedDecisions, 1);
  assert.equal(res.body.items[0].decision, 'reject');
  assert.ok(application.id);
});
