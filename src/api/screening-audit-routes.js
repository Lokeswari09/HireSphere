import { createScreeningAuditService } from '../services/screening-audit-service.js';

export function registerScreeningAuditRoutes(app) {
  const service = createScreeningAuditService({ store: app.context.store });
  app.context.services.screeningAudit = service;
  app.get('/api/screening/audit', (ctx) => ({
    status: 200,
    body: {
      summary: service.summary(ctx.query.jobId ?? null),
      items: service.list(ctx.query.jobId ?? null),
    },
  }));
}
