import { createInterviewSummaryService } from '../services/interview-summary-service.js';

export function registerInterviewSummaryRoutes(app) {
  const service = createInterviewSummaryService({ store: app.context.store });
  app.context.services.interviewSummary = service;
  app.get('/api/applications/:id/interview-summary', (ctx) => ({
    status: 200,
    body: service.forApplication(ctx.params.id),
  }));
}
