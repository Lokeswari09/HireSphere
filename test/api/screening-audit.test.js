import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';
import { seedScreening } from '../screening-helpers.js';

test('reports screening audit entries and summary metrics', async () => {
  const { app, headers } = await createTestContext('admin');
  const { application, job } = await seedScreening(app, headers);
  await app.handle({ method: 'POST', path: `/api/applications/${application.id}/screen`, headers });
  const res = await app.handle({ method: 'GET', path: `/api/screening/audit?jobId=${job.id}`, headers });
  assert.equal(res.status, 200);
  assert.equal(res.body.summary.total, 1);
  assert.equal(res.body.summary.shortlisted, 1);
  assert.equal(res.body.items[0].applicationId, application.id);
  assert.ok(res.body.items[0].evaluatedAt);
});
