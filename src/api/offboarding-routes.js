import { requireRoles } from '../http/middleware/rbac.js';
import { createOffboardingService } from '../services/offboarding-service.js';

export function registerOffboardingRoutes(app) {
  const service = createOffboardingService({ store: app.context.store });
  app.context.services.offboarding = service;
  const manage = [requireRoles('admin', 'manager')];

  app.get('/api/offboarding/summary', (ctx) => ({ status: 200, body: { items: service.summary() } }));
  app.get('/api/employees/:id/offboarding', (ctx) => ({ status: 200, body: service.get(ctx.params.id) }));
  app.post('/api/employees/:id/offboarding', manage, (ctx) => ({ status: 200, body: service.start(ctx.params.id, ctx.body) }));
  app.patch('/api/employees/:id/offboarding/tasks', manage, (ctx) => ({
    status: 200,
    body: service.toggle(ctx.params.id, ctx.body?.key, ctx.body?.done ?? true),
  }));
}
