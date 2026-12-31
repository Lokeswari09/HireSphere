import { createUserService } from './user-service.js';
import { signToken, verifyToken } from '../security/tokens.js';
import { verifyPassword } from '../security/password.js';
import { UnauthorizedError } from '../core/errors.js';

export function createAuthService({ store, config, clock }) {
  const users = createUserService({ store });
  const secret = config.sessionSecret;

  function issueSession(user) {
    const token = signToken({ sub: user.id, role: user.role, ttlSeconds: 3600 }, { secret, clock });
    return { token, tokenType: 'Bearer', expiresInSeconds: 3600, user };
  }

  return {
    register(input) {
      const user = users.createUser(input);
      return issueSession(user);
    },
    login({ email, password }) {
      const account = users.findByEmail(email);
      if (!account || !verifyPassword(password, account.passwordHash)) {
        throw new UnauthorizedError('Invalid email or password');
      }
      return issueSession(users.getById(account.id));
    },
    authenticate(header) {
      if (typeof header !== 'string' || !header.startsWith('Bearer ')) {
        throw new UnauthorizedError('Expected Bearer token in Authorization header');
      }
      const claims = verifyToken(header.slice(7).trim(), { secret, clock });
      const user = users.getById(claims.sub);
      return { ...user, tokenRole: claims.role };
    },
    verifySession(token) {
      const claims = verifyToken(token, { secret, clock });
      return { ...users.getById(claims.sub), tokenRole: claims.role };
    },
    users,
  };
}
