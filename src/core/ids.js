import { randomUUID, randomBytes } from 'node:crypto';

export function createId(prefix = 'id') {
  return `${prefix}_${randomUUID().replaceAll('-', '')}`;
}

export function createToken(bytes = 24) {
  return randomBytes(bytes).toString('base64url');
}
