import { created } from '../http/app.js';
import { requireRoles } from '../http/middleware/rbac.js';
import { createInterviewService } from '../services/interview-service.js';

export function registerInterviewRoutes(app) {
  const interviews = createInterviewService({ store: app.context.store });
  app.context.services.interviews = interviews;
  const manage = [requireRoles('admin', 'recruiter', 'manager', 'interviewer')];

  app.get('/api/interviews', (ctx) => ({ status: 200, body: interviews.listInterviews(ctx.query) }));
  app.post('/api/interviews', manage, (ctx) => created(ctx, interviews.createInterview(ctx.body)));
  app.get('/api/interviews/:id', (ctx) => ({ status: 200, body: interviews.getInterview(ctx.params.id) }));
}
