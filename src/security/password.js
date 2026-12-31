import { scryptSync, randomBytes, timingSafeEqual } from 'node:crypto';
import { ValidationError } from '../core/errors.js';

const KEY_LENGTH = 64;
const SCRYPT_PARAMS = { N: 16384, r: 8, p: 1 };

export function assertPasswordStrength(password) {
  if (typeof password !== 'string' || password.length < 10) {
    throw new ValidationError('Password must be at least 10 characters', { password: 'must be at least 10 characters' });
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    throw new ValidationError('Password must contain letters and digits', { password: 'must contain letters and digits' });
  }
}

export function hashPassword(password, salt = randomBytes(16).toString('hex')) {
  assertPasswordStrength(password);
  const derived = scryptSync(password, salt, KEY_LENGTH, SCRYPT_PARAMS).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password, stored) {
  if (typeof password !== 'string' || typeof stored !== 'string') return false;
  const parts = stored.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, expectedHex] = parts;
  const expected = Buffer.from(expectedHex, 'hex');
  const actual = scryptSync(password, salt, expected.length, SCRYPT_PARAMS);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
