import { requireRoles } from '../http/middleware/rbac.js';
import { createOrgChartService } from '../services/org-chart-service.js';

export function registerOrgChartRoutes(app) {
  const org = createOrgChartService({ store: app.context.store });
  const manage = [requireRoles('admin', 'manager')];
  app.context.services.orgChart = org;
  app.get('/api/employees/org-chart', (ctx) => ({ status: 200, body: { roots: org.tree(ctx.query.rootId ?? null) } }));
  app.get('/api/employees/:id/hierarchy', (ctx) => ({
    status: 200,
    body: { chain: org.chain(ctx.params.id), directReports: org.directReports(ctx.params.id) },
  }));
  app.patch('/api/employees/:id/manager', manage, (ctx) => ({
    status: 200,
    body: app.context.services.employees.setManager(ctx.params.id, ctx.body?.managerId ?? null),
  }));
}
