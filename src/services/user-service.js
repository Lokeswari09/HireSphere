import { Validator } from '../core/validation.js';
import { createId } from '../core/ids.js';
import { ConflictError, NotFoundError } from '../core/errors.js';
import { ROLES } from '../core/constants.js';
import { hashPassword } from '../security/password.js';
import { assertRole, normalizeEmail, toPublicUser } from '../domain/user.js';

export function createUserService({ store }) {
  const users = () => store.collection('users');

  return {
    createUser(input) {
      const data = new Validator(input)
        .string('name', { min: 2, max: 120 })
        .email('email')
        .enum('role', Object.values(ROLES), { required: false })
        .string('password')
        .done();
      assertRole(data.role ?? ROLES.EMPLOYEE);
      const email = normalizeEmail(data.email);
      if (users().findWhere((user) => user.email === email).length > 0) {
        throw new ConflictError('An account with this email already exists', { email });
      }
      const created = users().insert({
        name: data.name,
        email,
        role: data.role ?? ROLES.EMPLOYEE,
        passwordHash: hashPassword(data.password),
      }, createId('usr'));
      return toPublicUser(created);
    },
    getById(id) {
      return toPublicUser(users().get(id));
    },
    findByEmail(email) {
      return users().findWhere((user) => user.email === normalizeEmail(email))[0] ?? null;
    },
    list() {
      return users().list().map(toPublicUser);
    },
    remove(id) {
      return toPublicUser(users().remove(id));
    },
    ensureExists(id) {
      if (!users().find(id)) throw new NotFoundError('User', id);
    },
  };
}
