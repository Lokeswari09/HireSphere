import test from 'node:test';
import assert from 'node:assert/strict';
import { validateJobInput } from '../../src/domain/job.js';
import { ValidationError } from '../../src/core/errors.js';

const base = { title: 'Engineer', departmentId: 'dep_1', salaryMin: 100000, salaryMax: 140000, headcount: 2 };

test('accepts valid job fields', () => {
  const result = validateJobInput({
    ...base,
    opensAt: '2026-01-01T00:00:00Z',
    closesAt: '2026-02-01T00:00:00Z',
  });
  assert.equal(result.headcount, 2);
  assert.equal(result.salaryMax, 140000);
});

test('rejects inverted salary ranges and schedules', () => {
  assert.throws(() => validateJobInput({ ...base, salaryMin: 150000 }), /salary range/);
  assert.throws(() => validateJobInput({ ...base, salaryMax: 50000 }), /salary range/);
  assert.throws(() => validateJobInput({
    ...base, opensAt: '2026-02-01T00:00:00Z', closesAt: '2026-01-01T00:00:00Z'
  }), /schedule/);
  assert.throws(() => validateJobInput({ ...base, headcount: 0 }), /headcount/);
});
