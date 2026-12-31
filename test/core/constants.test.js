import test from 'node:test';
import assert from 'node:assert/strict';
import { APP_NAME, APP_VERSION, HTTP_STATUS, ROLES, JOB_STATUSES } from '../../src/core/constants.js';

test('exposes application metadata', () => {
  assert.equal(APP_NAME, 'HireSphere');
  assert.match(APP_VERSION, /^\d+\.\d+\.\d+$/);
});

test('defines the standard HTTP status codes', () => {
  assert.equal(HTTP_STATUS.OK, 200);
  assert.equal(HTTP_STATUS.CREATED, 201);
  assert.equal(HTTP_STATUS.NO_CONTENT, 204);
  assert.equal(HTTP_STATUS.TOO_MANY_REQUESTS, 429);
  assert.equal(HTTP_STATUS.INTERNAL_SERVER_ERROR, 500);
});

test('freezes role and job lifecycle definitions', () => {
  assert.equal(Object.isFrozen(ROLES), true);
  assert.equal(Object.isFrozen(JOB_STATUSES), true);
  assert.ok(JOB_STATUSES.includes('published'));
});
