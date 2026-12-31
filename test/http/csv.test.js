import test from 'node:test';
import assert from 'node:assert/strict';
import { csvCell, toCsv } from '../../src/http/csv.js';
import { createTestContext } from '../helpers.js';

test('escapes commas, quotes, newlines and null values', () => {
  assert.equal(csvCell(null), '');
  assert.equal(csvCell('Engineer, Senior'), '"Engineer, Senior"');
  assert.equal(csvCell('Say "hello"'), '"Say ""hello"""');
  assert.equal(csvCell('line1\nline2'), '"line1\nline2"');
  assert.equal(toCsv([{ a: 'x,y', b: null }], [{ key: 'a', label: 'A' }, { key: 'b', label: 'B' }]),
    'A,B\r\n"x,y",\r\n');
});

test('exports jobs as CSV without static routes being shadowed', async () => {
  const { app, headers } = await createTestContext('admin');
  const dept = await app.handle({ method: 'POST', path: '/api/departments', headers, body: { name: 'Engineering' } });
  await app.handle({
    method: 'POST', path: '/api/jobs', headers,
    body: { title: 'Engineer, Senior', departmentId: dept.body.id, skills: ['Node.js'] },
  });
  const res = await app.handle({ method: 'GET', path: '/api/jobs/export.csv', headers });
  assert.equal(res.status, 200);
  assert.match(res.headers['content-type'], /text\/csv/);
  assert.match(res.body, /"Engineer, Senior"/);
});
