import test from 'node:test';
import assert from 'node:assert/strict';
import { scoreJobMatch } from '../../src/services/job-match-service.js';
import { seedScreening } from '../screening-helpers.js';
import { createTestContext } from '../helpers.js';

test('scores skill coverage and title relevance', () => {
  const result = scoreJobMatch(
    { id: 'job_1', title: 'Backend Engineer', skills: ['Node.js', 'TypeScript', 'Docker'] },
    'Node.js TypeScript Backend Engineer',
  );
  assert.equal(result.matchedSkills.length, 2);
  assert.equal(result.missingSkills.length, 1);
  assert.ok(result.score > 70 && result.score <= 100);
  assert.equal(scoreJobMatch({ id: 'job_1', title: 'Engineer', skills: [] }, 'Experienced engineer').score, 30);
});

test('exposes job-to-candidate match over HTTP', async () => {
  const { app, headers } = await createTestContext('admin');
  const { job, candidate } = await seedScreening(app, headers);
  const res = await app.handle({ method: 'GET', path: `/api/jobs/${job.id}/match/${candidate.id}`, headers });
  assert.equal(res.status, 200);
  assert.equal(res.body.score, 85);
  assert.deepEqual(res.body.missingSkills, []);
});
