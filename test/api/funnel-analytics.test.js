import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';
import { seedAnalytics } from '../analytics-helpers.js';

test('computes stage reach and step conversion rates', async () => {
  const { app, headers } = await createTestContext('admin');
  const { job } = await seedAnalytics(app, headers, { stages: ['screening', 'interview', 'offer', 'hired'] });
  await seedAnalytics(app, headers, { stages: ['screening'] });
  const res = await app.handle({ method: 'GET', path: `/api/analytics/funnel?jobId=${job.id}`, headers });
  assert.equal(res.status, 200);
  assert.equal(res.body.total, 1);
  assert.equal(res.body.reached.hired, 1);
  assert.equal(res.body.hireRate, 100);
  const all = await app.handle({ method: 'GET', path: '/api/analytics/funnel', headers });
  assert.equal(all.body.reached.applied, 2);
  assert.equal(all.body.reached.offer, 1);
  assert.equal(all.body.hireRate, 50);
  assert.equal(all.body.stepConversion.applied_to_screening, 100);
  assert.equal(all.body.stepConversion.screening_to_interview, 50);
});
