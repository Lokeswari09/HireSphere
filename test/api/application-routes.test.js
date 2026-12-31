import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';

async function seed() {
  const ctx = await createTestContext('admin');
  const dept = await ctx.app.handle({ method: 'POST', path: '/api/departments', headers: ctx.headers, body: { name: 'Engineering' } });
  const job = await ctx.app.handle({ method: 'POST', path: '/api/jobs', headers: ctx.headers,
    body: { title: 'Backend Engineer', departmentId: dept.body.id } });
  await ctx.app.handle({ method: 'POST', path: `/api/jobs/${job.body.id}/publish`, headers: ctx.headers });
  const candidate = await ctx.app.handle({ method: 'POST', path: '/api/candidates', headers: ctx.headers,
    body: { fullName: 'Ada Lovelace', email: 'ada@example.com' } });
  return { ...ctx, jobId: job.body.id, candidateId: candidate.body.id };
}

test('submits an application to a published job and prevents duplicates', async () => {
  const { app, headers, jobId, candidateId } = await seed();
  const created = await app.handle({
    method: 'POST', path: '/api/applications', headers,
    body: { candidateId, jobId, coverLetter: 'Excited to join' },
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.status, 'applied');
  const dup = await app.handle({
    method: 'POST', path: '/api/applications', headers, body: { candidateId, jobId },
  });
  assert.equal(dup.status, 409);
  const list = await app.handle({ method: 'GET', path: `/api/applications?jobId=${jobId}`, headers });
  assert.equal(list.body.total, 1);
});

test('rejects applications to draft jobs', async () => {
  const { app, headers, candidateId } = await seed();
  const dept = await app.handle({ method: 'POST', path: '/api/departments', headers, body: { name: 'Data' } });
  const draft = await app.handle({ method: 'POST', path: '/api/jobs', headers,
    body: { title: 'Data Engineer', departmentId: dept.body.id } });
  const bad = await app.handle({ method: 'POST', path: '/api/applications', headers,
    body: { candidateId, jobId: draft.body.id } });
  assert.equal(bad.status, 400);
});
