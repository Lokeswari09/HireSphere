import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';

test('exports and anonymizes candidate data', async () => {
  const { app, headers } = await createTestContext('admin');
  const candidate = await app.handle({
    method: 'POST', path: '/api/candidates', headers,
    body: { fullName: 'Ada Lovelace', email: 'ada@example.com', phone: '555-0100' },
  });
  await app.handle({
    method: 'POST', path: `/api/candidates/${candidate.body.id}/notes`, headers,
    body: { body: 'Private note' },
  });
  const exported = await app.handle({ method: 'GET', path: `/api/candidates/${candidate.body.id}/export`, headers });
  assert.equal(exported.status, 200);
  assert.match(exported.headers['content-disposition'], /attachment/);
  assert.equal(exported.body.notes.length, 1);

  const anonymized = await app.handle({ method: 'POST', path: `/api/candidates/${candidate.body.id}/anonymize`, headers });
  assert.equal(anonymized.body.anonymized, true);
  assert.equal(anonymized.body.phone, null);
  const notes = await app.handle({ method: 'GET', path: `/api/candidates/${candidate.body.id}/notes`, headers });
  assert.equal(notes.body.items.length, 0);
});
