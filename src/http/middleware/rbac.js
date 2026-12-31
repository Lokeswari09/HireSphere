import { ForbiddenError } from '../../core/errors.js';

export function createAuthMiddleware(authService, { publicPaths = [] } = {}) {
  const allow = new Set(publicPaths);
  return async function authenticateRequest(ctx) {
    ctx.user = null;
    if (allow.has(ctx.path)) return;
    ctx.user = authService.authenticate(ctx.headers.authorization);
  };
}

export function requireRoles(...roles) {
  const allowed = new Set(roles);
  return async function authorizeRequest(ctx) {
    if (!ctx.user) throw new ForbiddenError('Authentication required');
    if (!allowed.has(ctx.user.role) && !allowed.has(ctx.user.tokenRole)) {
      throw new ForbiddenError(`Requires one of: ${roles.join(', ')}`);
    }
  };
}
