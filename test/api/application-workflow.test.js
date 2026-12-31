import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';

test('enforces application transitions and records events', async () => {
  const { app, headers } = await createTestContext('admin');
  const dept = await app.handle({ method: 'POST', path: '/api/departments', headers, body: { name: 'Engineering' } });
  const job = await app.handle({ method: 'POST', path: '/api/jobs', headers,
    body: { title: 'Backend Engineer', departmentId: dept.body.id } });
  await app.handle({ method: 'POST', path: `/api/jobs/${job.body.id}/publish`, headers });
  const candidate = await app.handle({ method: 'POST', path: '/api/candidates', headers,
    body: { fullName: 'Ada', email: 'ada@example.com' } });
  const application = await app.handle({ method: 'POST', path: '/api/applications', headers,
    body: { candidateId: candidate.body.id, jobId: job.body.id } });
  const id = application.body.id;

  const illegal = await app.handle({ method: 'POST', path: `/api/applications/${id}/transition`, headers,
    body: { status: 'hired' } });
  assert.equal(illegal.status, 400);
  const first = await app.handle({ method: 'POST', path: `/api/applications/${id}/transition`, headers,
    body: { status: 'screening', note: 'Reviewed resume' } });
  assert.equal(first.body.status, 'screening');
  const events = await app.handle({ method: 'GET', path: `/api/applications/${id}/events`, headers });
  assert.equal(events.body.items.length, 1);
  assert.equal(events.body.items[0].fromStatus, 'applied');
  assert.equal(events.body.items[0].note, 'Reviewed resume');
});
