import { requireRoles } from '../http/middleware/rbac.js';
import { createScreeningEvaluationService } from '../services/screening-evaluation-service.js';

export function registerScreeningEvaluationRoutes(app) {
  const service = createScreeningEvaluationService({ store: app.context.store });
  app.context.services.screeningEvaluation = service;
  const manage = [requireRoles('admin', 'recruiter')];

  app.post('/api/jobs/:id/screen-all', manage, (ctx) => ({
    status: 200,
    body: service.evaluateJob(ctx.params.id, { minScoreOverride: ctx.body?.minScore ?? null }),
  }));
  app.post('/api/jobs/:id/rescreen', manage, (ctx) => ({
    status: 200,
    body: service.evaluateJob(ctx.params.id, { minScoreOverride: ctx.body?.minScore ?? null }),
  }));
  app.post('/api/applications/:id/screen', manage, (ctx) => ({
    status: 200,
    body: service.evaluate(ctx.params.id, { minScoreOverride: ctx.body?.minScore ?? null }),
  }));
  app.get('/api/applications/:id/screening', (ctx) => ({
    status: 200,
    body: service.getResult(ctx.params.id),
  }));
}
