import test from 'node:test';
import assert from 'node:assert/strict';
import { Validator, validateObject } from '../../src/core/validation.js';
import { ValidationError } from '../../src/core/errors.js';

test('validates and normalizes a payload', () => {
  const result = validateObject({ name: '  Ada  ', email: 'ada@example.com', age: '36' }, (v) =>
    v.string('name').email('email').number('age', { min: 18, integer: true })
  );
  assert.equal(result.name, 'Ada');
  assert.equal(result.age, 36);
});

test('aggregates multiple field errors', () => {
  assert.throws(
    () => new Validator({ email: 'bad', status: 'unknown' }).email('email').enum('status', ['open']).done(),
    (err) => Boolean(err instanceof ValidationError && err.fieldErrors.email && err.fieldErrors.status)
  );
});

test('rejects invalid dates and non-object bodies', () => {
  assert.throws(() => new Validator({ startsAt: 'not-a-date' }).date('startsAt').done(), /Validation/);
  assert.throws(() => new Validator(null).string('name').done(), (err) => Boolean(err.fieldErrors.body));
});
