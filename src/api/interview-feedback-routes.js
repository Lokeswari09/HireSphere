import { created } from '../http/app.js';
import { requireRoles } from '../http/middleware/rbac.js';
import { createInterviewFeedbackService } from '../services/interview-feedback-service.js';

export function registerInterviewFeedbackRoutes(app) {
  const service = createInterviewFeedbackService({ store: app.context.store });
  app.context.services.interviewFeedback = service;
  const manage = [requireRoles('admin', 'recruiter', 'manager', 'interviewer')];

  app.get('/api/interviews/:id/feedback', (ctx) => ({
    status: 200,
    body: service.getForInterview(ctx.params.id),
  }));
  app.post('/api/interviews/:id/feedback', manage, (ctx) => created(ctx, service.submit(ctx.params.id, ctx.body)));
}
