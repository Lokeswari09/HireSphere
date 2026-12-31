import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';
import { seedInterview } from '../interview-helpers.js';

test('reschedules with version checks, conflict checks and audit events', async () => {
  const { app, headers } = await createTestContext('admin');
  const { interview } = await seedInterview(app, headers);
  const stale = await app.handle({ method: 'PATCH', path: `/api/interviews/${interview.id}/reschedule`, headers,
    body: { version: 9, scheduledAt: '2027-02-02T10:00:00.000Z' } });
  assert.equal(stale.status, 409);
  const moved = await app.handle({ method: 'PATCH', path: `/api/interviews/${interview.id}/reschedule`, headers,
    body: { version: interview.version, scheduledAt: '2027-02-02T10:00:00.000Z', durationMinutes: 45 } });
  assert.equal(moved.status, 200);
  assert.equal(moved.body.durationMinutes, 45);
  const events = app.context.store.collection('interview_events').findWhere((e) => e.interviewId === interview.id);
  assert.equal(events.length, 1);
  assert.equal(events[0].previousAt, '2027-02-01T10:00:00.000Z');
});
