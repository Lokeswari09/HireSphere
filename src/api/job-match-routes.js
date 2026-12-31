import { createJobMatchService } from '../services/job-match-service.js';

export function registerJobMatchRoutes(app) {
  const service = createJobMatchService({ store: app.context.store });
  app.context.services.jobMatch = service;
  app.get('/api/jobs/:id/match/:candidateId', (ctx) => ({
    status: 200,
    body: service.matchCandidate(ctx.params.id, ctx.params.candidateId),
  }));
}
