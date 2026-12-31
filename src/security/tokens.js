import { createHmac, timingSafeEqual } from 'node:crypto';
import { createClock } from '../core/clock.js';
import { UnauthorizedError } from '../core/errors.js';

function base64url(value) {
  return Buffer.from(JSON.stringify(value)).toString('base64url');
}

export function signToken({ sub, role, ttlSeconds = 3600 }, { secret, clock = createClock() }) {
  if (!secret) throw new Error('Session secret is required');
  const issuedAt = clock.timestamp();
  const payload = { sub, role, iat: issuedAt, exp: issuedAt + ttlSeconds * 1000 };
  const body = base64url(payload);
  const signature = createHmac('sha256', secret).update(body).digest('base64url');
  return `${body}.${signature}`;
}

export function verifyToken(token, { secret, clock = createClock() }) {
  if (!secret || typeof token !== 'string') throw new UnauthorizedError('Invalid session token');
  const parts = token.split('.');
  if (parts.length !== 2) throw new UnauthorizedError('Invalid session token');
  const [body, signature] = parts;
  const expected = createHmac('sha256', secret).update(body).digest();
  const actual = Buffer.from(signature, 'base64url');
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    throw new UnauthorizedError('Invalid session token signature');
  }
  let payload;
  try {
    payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  } catch {
    throw new UnauthorizedError('Invalid session token payload');
  }
  if (!payload.sub || !payload.role || typeof payload.exp !== 'number') {
    throw new UnauthorizedError('Incomplete session token');
  }
  if (clock.timestamp() >= payload.exp) throw new UnauthorizedError('Session token expired');
  return payload;
}
