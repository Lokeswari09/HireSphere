import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';

test('stores resume metadata and rejects oversized or unsupported files', async () => {
  const { app, headers } = await createTestContext('admin');
  const candidate = await app.handle({
    method: 'POST', path: '/api/candidates', headers,
    body: { fullName: 'Katherine Johnson', email: 'katherine@example.com' },
  });
  const resume = await app.handle({
    method: 'POST', path: `/api/candidates/${candidate.body.id}/resumes`, headers,
    body: { fileName: 'katherine.txt', mimeType: 'text/plain', sizeBytes: 1200, text: 'Mathematics NASA' },
  });
  assert.equal(resume.status, 201);
  const list = await app.handle({ method: 'GET', path: `/api/candidates/${candidate.body.id}/resumes`, headers });
  assert.equal(list.body.items.length, 1);
  const bad = await app.handle({
    method: 'POST', path: `/api/candidates/${candidate.body.id}/resumes`, headers,
    body: { fileName: 'huge.txt', mimeType: 'text/plain', sizeBytes: 99999999 },
  });
  assert.equal(bad.status, 400);
  const wrongType = await app.handle({
    method: 'POST', path: `/api/candidates/${candidate.body.id}/resumes`, headers,
    body: { fileName: 'virus.exe', mimeType: 'application/octet-stream', sizeBytes: 10 },
  });
  assert.equal(wrongType.status, 400);
});
