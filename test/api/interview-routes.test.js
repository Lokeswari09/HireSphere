import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';
import { seedInterview } from '../interview-helpers.js';

test('schedules an interview and lists by application', async () => {
  const { app, headers } = await createTestContext('admin');
  const { application, interview } = await seedInterview(app, headers);
  assert.equal(interview.status, 'scheduled');
  assert.equal(interview.durationMinutes, 60);
  const list = await app.handle({ method: 'GET', path: `/api/interviews?applicationId=${application.id}`, headers });
  assert.equal(list.body.items.length, 1);
  const bad = await app.handle({ method: 'POST', path: '/api/interviews', headers,
    body: { applicationId: application.id, interviewerId: 'usr_missing', scheduledAt: '2027-02-01T10:00:00Z' } });
  assert.equal(bad.status, 400);
});
