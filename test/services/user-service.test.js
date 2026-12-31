import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../../src/storage/store.js';
import { createUserService } from '../../src/services/user-service.js';
import { ConflictError, ValidationError } from '../../src/core/errors.js';

test('creates users with normalized emails and hides password hashes', () => {
  const service = createUserService({ store: createStore() });
  const user = service.createUser({
    name: 'Ada Lovelace',
    email: '  ADA@Example.COM ',
    password: 'strong-password-1',
    role: 'admin',
  });
  assert.equal(user.email, 'ada@example.com');
  assert.equal(user.role, 'admin');
  assert.equal('passwordHash' in user, false);
  assert.equal(service.getById(user.id).name, 'Ada Lovelace');
});

test('rejects duplicate emails and invalid roles', () => {
  const service = createUserService({ store: createStore() });
  service.createUser({ name: 'Ada', email: 'ada@example.com', password: 'strong-password-1' });
  assert.throws(() => service.createUser({
    name: 'Other', email: 'ADA@example.com', password: 'strong-password-2'
  }), ConflictError);
  assert.throws(() => service.createUser({
    name: 'Other', email: 'other@example.com', password: 'strong-password-2', role: 'superuser'
  }), ValidationError);
});
