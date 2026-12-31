import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';
import { createClock } from '../../src/core/clock.js';
import { seedInterview } from '../interview-helpers.js';

test('lists upcoming interviews within a window and records reminders', async () => {
  const clock = createClock(new Date('2027-02-01T09:00:00.000Z'));
  const { app, headers } = await createTestContext('admin', { clock });
  const { interview } = await seedInterview(app, headers, { scheduledAt: '2027-02-01T10:00:00.000Z' });
  const upcoming = await app.handle({ method: 'GET', path: '/api/interviews/upcoming?withinMinutes=120', headers });
  assert.equal(upcoming.body.items.length, 1);
  const outside = await app.handle({ method: 'GET', path: '/api/interviews/upcoming?withinMinutes=30', headers });
  assert.equal(outside.body.items.length, 0);
  const reminder = await app.handle({ method: 'POST', path: `/api/interviews/${interview.id}/reminder`, headers,
    body: { channel: 'email' } });
  assert.equal(reminder.status, 201);
  const list = await app.handle({ method: 'GET', path: `/api/interviews/${interview.id}/reminders`, headers });
  assert.equal(list.body.items.length, 1);
});
