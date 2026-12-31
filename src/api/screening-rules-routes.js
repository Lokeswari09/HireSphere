import { requireRoles } from '../http/middleware/rbac.js';
import { createScreeningRulesService } from '../services/screening-rules-service.js';

export function registerScreeningRulesRoutes(app) {
  const service = createScreeningRulesService({ store: app.context.store });
  app.context.services.screeningRules = service;
  const manage = [requireRoles('admin', 'recruiter', 'manager')];

  app.get('/api/jobs/:id/screening-rules', (ctx) => ({ status: 200, body: service.getRules(ctx.params.id) }));
  app.put('/api/jobs/:id/screening-rules', manage, (ctx) => ({
    status: 200,
    body: service.saveRules(ctx.params.id, ctx.body),
  }));
}
