import { created } from '../http/app.js';
import { requireRoles } from '../http/middleware/rbac.js';
import { createEmployeeService } from '../services/employee-service.js';

export function registerEmployeeRoutes(app) {
  const service = createEmployeeService({ store: app.context.store });
  app.context.services.employees = service;
  const manage = [requireRoles('admin', 'manager', 'recruiter')];

  app.get('/api/employees', (ctx) => ({ status: 200, body: service.listEmployees(ctx.query) }));
  app.post('/api/employees', manage, (ctx) => created(ctx, service.createEmployee(ctx.body)));
  app.get('/api/employees/:id', (ctx) => ({ status: 200, body: service.getEmployee(ctx.params.id) }));
  app.post('/api/employees/:id/status', manage, (ctx) => ({
    status: 200,
    body: service.transitionStatus(ctx.params.id, ctx.body?.status, ctx.body?.note ?? null),
  }));
  app.get('/api/employees/:id/events', (ctx) => ({ status: 200, body: { items: service.listEvents(ctx.params.id) } }));
  app.patch('/api/employees/:id', manage, (ctx) => ({
    status: 200,
    body: service.updateEmployee(ctx.params.id, ctx.body ?? {}),
  }));
}
