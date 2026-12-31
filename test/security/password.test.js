import test from 'node:test';
import assert from 'node:assert/strict';
import { hashPassword, verifyPassword, assertPasswordStrength } from '../../src/security/password.js';

test('hashes and verifies passwords with unique salts', () => {
  const first = hashPassword('correct-horse-42');
  const second = hashPassword('correct-horse-42');
  assert.notEqual(first, second);
  assert.equal(verifyPassword('correct-horse-42', first), true);
  assert.equal(verifyPassword('wrong-password-1', first), false);
  assert.equal(verifyPassword('correct-horse-42', 'invalid-format'), false);
});

test('rejects weak passwords', () => {
  assert.throws(() => assertPasswordStrength('short1'), /10 characters/);
  assert.throws(() => hashPassword('letters-only'), /letters and digits/);
});
