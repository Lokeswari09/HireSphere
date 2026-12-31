import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';
import { seedInterview } from '../interview-helpers.js';

test('rejects overlapping interviews for the same interviewer or application', async () => {
  const { app, headers } = await createTestContext('admin');
  const { application, interviewer } = await seedInterview(app, headers);
  const overlap = await app.handle({ method: 'POST', path: '/api/interviews', headers,
    body: { applicationId: application.id, interviewerId: interviewer.id, scheduledAt: '2027-02-01T10:30:00.000Z', durationMinutes: 30 } });
  assert.equal(overlap.status, 400);
  assert.match(overlap.body.error.details.fieldErrors.scheduledAt, /overlaps/);
  const adjacent = await app.handle({ method: 'POST', path: '/api/interviews', headers,
    body: { applicationId: application.id, interviewerId: interviewer.id, scheduledAt: '2027-02-01T11:00:00.000Z', durationMinutes: 30 } });
  assert.equal(adjacent.status, 201);
});
