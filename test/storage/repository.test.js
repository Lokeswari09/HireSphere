import test from 'node:test';
import assert from 'node:assert/strict';
import { createRepository } from '../../src/storage/repository.js';
import { createClock } from '../../src/core/clock.js';
import { ConflictError, NotFoundError } from '../../src/core/errors.js';

test('inserts, reads, updates and removes records with versioning', () => {
  const clock = createClock('2026-01-01T00:00:00.000Z');
  const repo = createRepository({ name: 'jobs', clock });
  const created = repo.insert({ title: 'Engineer' }, 'job_1');
  assert.equal(created.version, 1);
  assert.equal(created.createdAt, '2026-01-01T00:00:00.000Z');
  clock.advanceMilliseconds(1000);
  const updated = repo.update('job_1', { title: 'Senior Engineer' }, 1);
  assert.equal(updated.version, 2);
  assert.equal(updated.updatedAt, '2026-01-01T00:00:01.000Z');
  assert.equal(updated.createdAt, created.createdAt);
  assert.equal(repo.remove('job_1', 2).id, 'job_1');
  assert.throws(() => repo.get('job_1'), NotFoundError);
});

test('rejects stale updates and duplicate ids', () => {
  const repo = createRepository({ name: 'jobs' });
  repo.insert({ title: 'A' }, 'job_1');
  assert.throws(() => repo.insert({ title: 'B' }, 'job_1'), ConflictError);
  assert.throws(() => repo.update('job_1', { title: 'B' }, 99), ConflictError);
  assert.equal(repo.get('job_1').title, 'A');
});
