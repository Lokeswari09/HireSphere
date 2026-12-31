import test from 'node:test';
import assert from 'node:assert/strict';
import { extractSkills, findSkill } from '../../src/domain/skills.js';
import { seedScreening } from '../screening-helpers.js';
import { createTestContext } from '../helpers.js';

test('extracts canonical skill names from aliases', () => {
  const skills = extractSkills('Strong NodeJS, postgres, and K8s experience with unit tests');
  assert.ok(skills.includes('Node.js'));
  assert.ok(skills.includes('PostgreSQL'));
  assert.ok(skills.includes('Kubernetes'));
  assert.ok(skills.includes('Testing'));
  assert.equal(findSkill('k8s').name, 'Kubernetes');
});

test('exposes skill catalog and candidate skills', async () => {
  const { app, headers } = await createTestContext('admin');
  const { candidate } = await seedScreening(app, headers, { resumeText: 'TypeScript and Docker' });
  const catalog = await app.handle({ method: 'GET', path: '/api/skills', headers });
  assert.ok(catalog.body.items.includes('TypeScript'));
  const extracted = await app.handle({ method: 'GET', path: `/api/candidates/${candidate.id}/skills`, headers });
  assert.deepEqual(extracted.body.skills, ['TypeScript', 'Docker']);
});
