import { requireRoles } from '../http/middleware/rbac.js';
import { createEmployeeContactService } from '../services/employee-contact-service.js';

export function registerEmployeeContactRoutes(app) {
  const service = createEmployeeContactService({ store: app.context.store });
  app.context.services.employeeContact = service;
  app.get('/api/employees/:id/contact', (ctx) => ({ status: 200, body: service.get(ctx.params.id) }));
  app.patch('/api/employees/:id/contact', [requireRoles('admin', 'manager', 'employee')], (ctx) => ({
    status: 200,
    body: service.update(ctx.params.id, ctx.body),
  }));
}
