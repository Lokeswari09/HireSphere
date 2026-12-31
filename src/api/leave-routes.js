import { created } from '../http/app.js';
import { requireRoles } from '../http/middleware/rbac.js';
import { createLeaveService } from '../services/leave-service.js';

export function registerLeaveRoutes(app) {
  const leave = createLeaveService({ store: app.context.store });
  app.context.services.leave = leave;
  const submit = [requireRoles('admin', 'manager', 'employee')];
  const approve = [requireRoles('admin', 'manager')];

  app.get('/api/leave/balance/:employeeId', (ctx) => ({ status: 200, body: leave.balance(ctx.params.employeeId) }));
  app.post('/api/leave/:id/decision', approve, (ctx) => ({
    status: 200,
    body: leave.decide(ctx.params.id, ctx.body?.decision, ctx.body?.note ?? null),
  }));
  app.get('/api/employees/:id/leave', (ctx) => ({ status: 200, body: { items: leave.list(ctx.params.id) } }));
  app.post('/api/employees/:id/leave', submit, (ctx) => created(ctx, leave.submit(ctx.params.id, ctx.body)));
}
