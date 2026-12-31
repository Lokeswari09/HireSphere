import { created } from '../http/app.js';
import { UnauthorizedError } from '../core/errors.js';

export function registerAuthRoutes(app) {
  const auth = app.context.services.auth;

  app.post('/api/auth/register', (ctx) => created(ctx, auth.register(ctx.body)));
  app.post('/api/auth/login', (ctx) => {
    if (!ctx.body || typeof ctx.body !== 'object') throw new UnauthorizedError('Credentials are required');
    return { status: 200, body: auth.login(ctx.body) };
  });
  app.get('/api/auth/me', (ctx) => ({ status: 200, body: { user: ctx.user ?? auth.authenticate(ctx.headers.authorization) } }));
}
