import { createResumeDedupeService } from '../services/resume-dedupe-service.js';

export function registerResumeDedupeRoutes(app) {
  const service = createResumeDedupeService({ store: app.context.store });
  app.context.services.resumeDedupe = service;
  app.get('/api/candidates/:id/duplicate-resumes', (ctx) => ({
    status: 200,
    body: { items: service.findDuplicates(ctx.params.id, { threshold: ctx.query.threshold ?? 0.8 }) },
  }));
}
