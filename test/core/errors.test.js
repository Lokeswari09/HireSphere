import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AppError, ValidationError, NotFoundError, ConflictError,
  UnauthorizedError, ForbiddenError, RateLimitError, toErrorEnvelope,
} from '../../src/core/errors.js';

test('maps typed errors to their HTTP statuses', () => {
  assert.equal(new ValidationError().status, 400);
  assert.equal(new NotFoundError('Job', 'j_1').status, 404);
  assert.equal(new ConflictError('Duplicate').status, 409);
  assert.equal(new UnauthorizedError().status, 401);
  assert.equal(new ForbiddenError().status, 403);
  assert.equal(new RateLimitError(30).status, 429);
});

test('includes field errors and request id in the error envelope', () => {
  const err = new ValidationError('Invalid input', { title: 'is required' });
  const envelope = toErrorEnvelope(err, 'req_123');
  assert.equal(envelope.status, 400);
  assert.equal(envelope.body.error.code, 'VALIDATION_ERROR');
  assert.deepEqual(envelope.body.error.details.fieldErrors, { title: 'is required' });
  assert.equal(envelope.body.error.requestId, 'req_123');
});

test('hides internal error details for unexpected failures', () => {
  const envelope = toErrorEnvelope(new Error('database password=secret'));
  assert.equal(envelope.status, 500);
  assert.equal(envelope.body.error.message, 'An unexpected error occurred');
  assert.equal(JSON.stringify(envelope).includes('secret'), false);
});
