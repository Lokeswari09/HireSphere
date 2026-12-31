import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';

test('filters, searches and paginates candidates', async () => {
  const { app, headers } = await createTestContext('admin');
  await app.handle({ method: 'POST', path: '/api/candidates', headers,
    body: { fullName: 'Ada Lovelace', email: 'ada@example.com', source: 'referral', location: 'London' } });
  await app.handle({ method: 'POST', path: '/api/candidates', headers,
    body: { fullName: 'Grace Hopper', email: 'grace@example.com', source: 'linkedin', location: 'New York' } });
  const ada = await app.handle({ method: 'GET', path: '/api/candidates?q=lovelace', headers });
  await app.handle({ method: 'POST', path: `/api/candidates/${ada.body.items[0].id}/tags`, headers, body: { tags: ['python'] } });

  const searched = await app.handle({ method: 'GET', path: '/api/candidates?q=lovelace', headers });
  assert.equal(searched.body.total, 1);
  assert.equal(searched.body.items[0].email, 'ada@example.com');
  const bySource = await app.handle({ method: 'GET', path: '/api/candidates?source=linkedin', headers });
  assert.equal(bySource.body.total, 1);
  const byName = await app.handle({ method: 'GET', path: '/api/candidates?sort=fullName&order=asc&pageSize=1', headers });
  assert.equal(byName.body.items[0].fullName, 'Ada Lovelace');
  assert.equal(byName.body.hasMore, true);
});
