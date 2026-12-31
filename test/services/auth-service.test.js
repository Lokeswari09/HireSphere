import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../../src/storage/store.js';
import { loadConfig } from '../../src/core/config.js';
import { createClock } from '../../src/core/clock.js';
import { createAuthService } from '../../src/services/auth-service.js';
import { UnauthorizedError } from '../../src/core/errors.js';

function setup() {
  const clock = createClock('2026-01-01T00:00:00.000Z');
  const auth = createAuthService({
    store: createStore({ clock }),
    config: loadConfig({ NODE_ENV: 'test', SESSION_SECRET: 'test-secret-with-at-least-32-characters' }),
    clock,
  });
  return { auth, clock };
}

test('registers, logs in and authenticates users', () => {
  const { auth } = setup();
  const registered = auth.register({ name: 'Ada', email: 'ada@example.com', password: 'strong-password-1', role: 'recruiter' });
  assert.equal(registered.tokenType, 'Bearer');
  const user = auth.authenticate(`Bearer ${registered.token}`);
  assert.equal(user.email, 'ada@example.com');
  assert.equal(user.role, 'recruiter');
  assert.equal('passwordHash' in user, false);
  const loggedIn = auth.login({ email: 'ADA@example.com', password: 'strong-password-1' });
  assert.equal(loggedIn.user.id, registered.user.id);
});

test('rejects wrong passwords and invalid headers', () => {
  const { auth } = setup();
  auth.register({ name: 'Ada', email: 'ada@example.com', password: 'strong-password-1' });
  assert.throws(() => auth.login({ email: 'ada@example.com', password: 'wrong-password-1' }), UnauthorizedError);
  assert.throws(() => auth.authenticate('Basic abc'), UnauthorizedError);
  assert.throws(() => auth.authenticate('Bearer malformed'), UnauthorizedError);
});
