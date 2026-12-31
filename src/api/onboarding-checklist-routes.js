import { requireRoles } from '../http/middleware/rbac.js';
import { createOnboardingChecklistService } from '../services/onboarding-checklist-service.js';

export function registerOnboardingChecklistRoutes(app) {
  const service = createOnboardingChecklistService({ store: app.context.store });
  app.context.services.onboardingChecklist = service;
  const manage = [requireRoles('admin', 'manager', 'recruiter')];

  app.get('/api/onboarding/summary', (ctx) => ({ status: 200, body: { items: service.summary() } }));
  app.get('/api/employees/:id/onboarding', (ctx) => ({ status: 200, body: service.get(ctx.params.id) }));
  app.post('/api/employees/:id/onboarding', manage, (ctx) => ({ status: 200, body: service.start(ctx.params.id) }));
  app.patch('/api/employees/:id/onboarding/tasks', manage, (ctx) => ({
    status: 200,
    body: service.toggle(ctx.params.id, ctx.body?.key, ctx.body?.done ?? true),
  }));
}
