import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';
import { seedScreening } from '../screening-helpers.js';

test('returns matched keyword evidence for a screened application', async () => {
  const { app, headers } = await createTestContext('admin');
  const { application } = await seedScreening(app, headers,
    { resumeText: 'Built APIs with Node.js and TypeScript in a distributed team' });
  await app.handle({ method: 'POST', path: `/api/applications/${application.id}/screen`, headers });
  const res = await app.handle({ method: 'GET', path: `/api/applications/${application.id}/screening/breakdown`, headers });
  assert.equal(res.status, 200);
  assert.deepEqual(res.body.matched, ['Node.js', 'TypeScript']);
  assert.ok(res.body.evidence.length === 2);
  assert.match(res.body.evidence[0].excerpt, /node.js/);
});
