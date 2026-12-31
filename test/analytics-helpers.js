import assert from 'node:assert/strict';

let seq = 0;

const PATH = ['screening', 'interview', 'offer', 'hired'];

export async function seedAnalytics(app, headers, {
  stages = [],
  source = 'direct',
  title = 'Data Engineer',
  fullName = null,
} = {}) {
  seq += 1;
  const dept = await app.handle({
    method: 'POST', path: '/api/departments', headers,
    body: { name: `Analytics Dept ${seq}` },
  });
  const job = await app.handle({
    method: 'POST', path: '/api/jobs', headers,
    body: { title, departmentId: dept.body.id, skills: ['SQL'] },
  });
  await app.handle({ method: 'POST', path: `/api/jobs/${job.body.id}/publish`, headers });
  const candidate = await app.handle({
    method: 'POST', path: '/api/candidates', headers,
    body: { fullName: fullName ?? `Candidate ${seq}`, email: `analytics-${seq}@example.com`, source },
  });
  const application = await app.handle({
    method: 'POST', path: '/api/applications', headers,
    body: { candidateId: candidate.body.id, jobId: job.body.id },
  });
  for (const stage of stages) {
    assert(PATH.includes(stage), `Unknown stage: ${stage}`);
  }
  const end = Math.min(stages.length, PATH.length);
  for (let i = 0; i < end; i += 1) {
    await app.handle({
      method: 'POST', path: `/api/applications/${application.body.id}/transition`, headers,
      body: { status: PATH[i] },
    });
  }
  return { dept: dept.body, job: job.body, candidate: candidate.body, application: application.body };
}
