import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';
import { seedScreening } from '../screening-helpers.js';

test('screens all applications for a job', async () => {
  const { app, headers } = await createTestContext('admin');
  const first = await seedScreening(app, headers, { resumeText: 'Node.js TypeScript Backend Engineer' });
  const candidate2 = await app.handle({ method: 'POST', path: '/api/candidates', headers,
    body: { fullName: 'Bob', email: 'bob@example.com' } });
  await app.handle({ method: 'POST', path: `/api/candidates/${candidate2.body.id}/resumes`, headers,
    body: { fileName: 'bob.txt', mimeType: 'text/plain', sizeBytes: 10, text: 'Visual design and Figma' } });
  await app.handle({ method: 'POST', path: '/api/applications', headers,
    body: { candidateId: candidate2.body.id, jobId: first.job.id } });

  const res = await app.handle({ method: 'POST', path: `/api/jobs/${first.job.id}/screen-all`, headers });
  assert.equal(res.status, 200);
  assert.equal(res.body.evaluated, 2);
  assert.equal(res.body.shortlisted, 1);
  assert.equal(res.body.rejected, 1);
});
