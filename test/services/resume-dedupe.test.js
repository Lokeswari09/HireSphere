import test from 'node:test';
import assert from 'node:assert/strict';
import { jaccardSimilarity } from '../../src/services/resume-dedupe-service.js';
import { createTestContext } from '../helpers.js';
import { seedScreening } from '../screening-helpers.js';

test('computes Jaccard similarity', () => {
  assert.equal(jaccardSimilarity('nodejs typescript', 'nodejs typescript'), 1);
  assert.equal(jaccardSimilarity('alpha beta', 'gamma delta'), 0);
  assert.equal(jaccardSimilarity('alpha beta', 'alpha gamma'), 0.333);
});

test('flags duplicate resumes across candidates', async () => {
  const { app, headers } = await createTestContext('admin');
  const text = 'Node.js TypeScript PostgreSQL Redis Docker';
  const first = await seedScreening(app, headers, { resumeText: text });
  const second = await seedScreening(app, headers, { resumeText: text });
  const res = await app.handle({
    method: 'GET', path: `/api/candidates/${first.candidate.id}/duplicate-resumes?threshold=0.9`, headers,
  });
  assert.equal(res.status, 200);
  assert.equal(res.body.items.length, 1);
  assert.equal(res.body.items[0].candidateId, second.candidate.id);
  assert.equal(res.body.items[0].similarity, 1);
});
