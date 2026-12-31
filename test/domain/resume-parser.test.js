import test from 'node:test';
import assert from 'node:assert/strict';
import { buildResumeProfile, normalizeResumeText, tokenizeResume } from '../../src/domain/resume-parser.js';
import { seedScreening } from '../screening-helpers.js';
import { createTestContext } from '../helpers.js';

test('normalizes text and computes term frequencies', () => {
  assert.equal(normalizeResumeText('Node.JS, C++ & TypeScript!'), 'node.js c++ typescript');
  assert.deepEqual(tokenizeResume('The Node.js and Node.js engineer'), ['node.js', 'node.js', 'engineer']);
  const profile = buildResumeProfile('TypeScript TypeScript Node.js');
  assert.equal(profile.wordCount, 3);
  assert.equal(profile.topTerms[0].term, 'typescript');
  assert.equal(profile.topTerms[0].count, 2);
});

test('exposes a candidate resume profile via HTTP', async () => {
  const { app, headers } = await createTestContext('admin');
  const { candidate } = await seedScreening(app, headers, { resumeText: 'PostgreSQL PostgreSQL Redis' });
  const res = await app.handle({ method: 'GET', path: `/api/candidates/${candidate.id}/resume-profile`, headers });
  assert.equal(res.status, 200);
  assert.equal(res.body.topTerms[0].term, 'postgresql');
});
