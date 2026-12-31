import { createInterviewReportService } from '../services/interview-report-service.js';

export function registerInterviewReportRoutes(app) {
  const service = createInterviewReportService({ store: app.context.store });
  app.context.services.interviewReport = service;
  app.get('/api/jobs/:id/interview-report', (ctx) => ({
    status: 200,
    body: service.forJob(ctx.params.id),
  }));
}
