import test from 'node:test';
import assert from 'node:assert/strict';
import { signToken, verifyToken } from '../../src/security/tokens.js';
import { createClock } from '../../src/core/clock.js';
import { UnauthorizedError } from '../../src/core/errors.js';

const secret = 'test-secret-with-at-least-32-characters';

test('signs and verifies valid tokens', () => {
  const clock = createClock('2026-01-01T00:00:00.000Z');
  const token = signToken({ sub: 'usr_1', role: 'admin', ttlSeconds: 60 }, { secret, clock });
  const claims = verifyToken(token, { secret, clock });
  assert.equal(claims.sub, 'usr_1');
  assert.equal(claims.role, 'admin');
  clock.advanceMilliseconds(59_000);
  assert.equal(verifyToken(token, { secret, clock }).sub, 'usr_1');
});

test('rejects tampering and expiry', () => {
  const clock = createClock('2026-01-01T00:00:00.000Z');
  const token = signToken({ sub: 'usr_1', role: 'admin', ttlSeconds: 10 }, { secret, clock });
  assert.throws(() => verifyToken(`${token}x`, { secret, clock }), UnauthorizedError);
  assert.throws(() => verifyToken(token, { secret: 'wrong-secret-0123456789abcdef0123456789' }), UnauthorizedError);
  clock.advanceMilliseconds(10_000);
  assert.throws(() => verifyToken(token, { secret, clock }), /expired/);
});
