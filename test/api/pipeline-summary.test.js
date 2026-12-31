import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';

test('summarizes the hiring pipeline and exports CSV', async () => {
  const { app, headers } = await createTestContext('admin');
  const dept = await app.handle({ method: 'POST', path: '/api/departments', headers, body: { name: 'Engineering' } });
  const job = await app.handle({ method: 'POST', path: '/api/jobs', headers,
    body: { title: 'Backend Engineer', departmentId: dept.body.id } });
  await app.handle({ method: 'POST', path: `/api/jobs/${job.body.id}/publish`, headers });
  const candidate = await app.handle({ method: 'POST', path: '/api/candidates', headers,
    body: { fullName: 'Ada', email: 'ada@example.com' } });
  const application = await app.handle({ method: 'POST', path: '/api/applications', headers,
    body: { candidateId: candidate.body.id, jobId: job.body.id } });
  await app.handle({ method: 'POST', path: `/api/applications/${application.body.id}/transition`, headers,
    body: { status: 'screening' } });

  const summary = await app.handle({ method: 'GET', path: `/api/pipeline/summary?jobId=${job.body.id}`, headers });
  assert.equal(summary.status, 200);
  assert.equal(summary.body.total, 1);
  assert.equal(summary.body.byStatus.screening, 1);
  const csv = await app.handle({ method: 'GET', path: '/api/applications/export.csv', headers });
  assert.equal(csv.status, 200);
  assert.match(csv.body, /Candidate ID/);
  assert.match(csv.body, /screening/);
});
