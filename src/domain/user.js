import { ROLES } from '../core/constants.js';
import { ValidationError } from '../core/errors.js';

export function assertRole(role) {
  if (!Object.values(ROLES).includes(role)) {
    throw new ValidationError('Invalid role', { role: `must be one of: ${Object.values(ROLES).join(', ')}` });
  }
}

export function normalizeEmail(email) {
  return String(email ?? '').trim().toLowerCase();
}

export function toPublicUser(user) {
  const { passwordHash: _ignored, ...safe } = user;
  return safe;
}
