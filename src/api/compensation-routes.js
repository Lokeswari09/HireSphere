import { created } from '../http/app.js';
import { requireRoles } from '../http/middleware/rbac.js';
import { createCompensationService } from '../services/compensation-service.js';

export function registerCompensationRoutes(app) {
  const service = createCompensationService({ store: app.context.store });
  app.context.services.compensation = service;
  const restricted = [requireRoles('admin', 'manager')];

  app.get('/api/employees/:id/compensation', restricted, (ctx) => ({
    status: 200,
    body: { current: service.current(ctx.params.id), items: service.history(ctx.params.id) },
  }));
  app.post('/api/employees/:id/compensation', restricted, (ctx) => created(ctx, service.record(ctx.params.id, ctx.body)));
}
