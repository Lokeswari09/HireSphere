import test from 'node:test';
import assert from 'node:assert/strict';
import { escapeIcs, toIcs } from '../../src/http/ics.js';
import { createTestContext } from '../helpers.js';
import { seedInterview } from '../interview-helpers.js';

test('escapes ICS values and formats UTC timestamps', () => {
  assert.equal(escapeIcs('A,B;C\nD'), 'A\\,B\\;C\\nD');
  const ics = toIcs([{
    id: 'int_1', createdAt: '2027-01-01T00:00:00.000Z',
    scheduledAt: '2027-02-01T10:00:00.000Z', durationMinutes: 60,
    summary: 'Backend Engineer', location: 'Room, A', status: 'scheduled',
  }]);
  assert.match(ics, /DTSTART:20270201T100000Z/);
  assert.match(ics, /DTEND:20270201T110000Z/);
  assert.match(ics, /LOCATION:Room\\, A/);
});

test('exports scheduled interviews as downloadable ICS', async () => {
  const { app, headers } = await createTestContext('admin');
  await seedInterview(app, headers);
  const res = await app.handle({ method: 'GET', path: '/api/interviews/calendar.ics', headers });
  assert.equal(res.status, 200);
  assert.match(res.headers['content-type'], /text\/calendar/);
  assert.match(res.body, /SUMMARY:Interview: Backend Engineer/);
});
