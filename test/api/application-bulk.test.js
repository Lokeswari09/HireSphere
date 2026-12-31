import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';

test('bulk-transitions applications with per-item results', async () => {
  const { app, headers } = await createTestContext('admin');
  const dept = await app.handle({ method: 'POST', path: '/api/departments', headers, body: { name: 'Engineering' } });
  const job = await app.handle({ method: 'POST', path: '/api/jobs', headers,
    body: { title: 'Backend Engineer', departmentId: dept.body.id } });
  await app.handle({ method: 'POST', path: `/api/jobs/${job.body.id}/publish`, headers });
  const c1 = await app.handle({ method: 'POST', path: '/api/candidates', headers,
    body: { fullName: 'Ada', email: 'ada@example.com' } });
  const c2 = await app.handle({ method: 'POST', path: '/api/candidates', headers,
    body: { fullName: 'Grace', email: 'grace@example.com' } });
  const a1 = await app.handle({ method: 'POST', path: '/api/applications', headers,
    body: { candidateId: c1.body.id, jobId: job.body.id } });
  const a2 = await app.handle({ method: 'POST', path: '/api/applications', headers,
    body: { candidateId: c2.body.id, jobId: job.body.id } });
  const res = await app.handle({ method: 'POST', path: '/api/applications/bulk-transition', headers,
    body: { ids: [a1.body.id, a2.body.id, 'app_missing'], status: 'screening' } });
  assert.equal(res.status, 200);
  assert.deepEqual(res.body.items.map((i) => i.status), ['ok', 'ok', 'failed']);
});
