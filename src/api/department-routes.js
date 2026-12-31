import { created, noContent } from '../http/app.js';
import { requireRoles } from '../http/middleware/rbac.js';
import { createDepartmentService } from '../services/department-service.js';

export function registerDepartmentRoutes(app) {
  const departments = createDepartmentService({ store: app.context.store });
  app.context.services.departments = departments;
  const manage = [requireRoles('admin', 'manager')];

  app.get('/api/departments', (ctx) => ({ status: 200, body: { items: departments.listDepartments() } }));
  app.get('/api/departments/summary', (ctx) => ({
    status: 200,
    body: { items: departments.getDepartmentSummary() },
  }));
  app.post('/api/departments', manage, (ctx) => created(ctx, departments.createDepartment(ctx.body)));
  app.get('/api/departments/:id', (ctx) => ({ status: 200, body: departments.getDepartment(ctx.params.id) }));
  app.patch('/api/departments/:id', manage, (ctx) => ({
    status: 200,
    body: departments.updateDepartment(ctx.params.id, ctx.body),
  }));
  app.delete('/api/departments/:id', manage, (ctx) => {
    departments.removeDepartment(ctx.params.id);
    return noContent(ctx);
  });
}
