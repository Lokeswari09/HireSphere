import { created } from '../http/app.js';
import { requireRoles } from '../http/middleware/rbac.js';
import { createInterviewService } from '../services/interview-service.js';

export function registerInterviewRoutes(app) {
  const interviews = createInterviewService({ store: app.context.store });
  app.context.services.interviews = interviews;
  const manage = [requireRoles('admin', 'recruiter', 'manager', 'interviewer')];

  app.get('/api/interviews', (ctx) => ({ status: 200, body: interviews.listInterviews(ctx.query) }));
  app.post('/api/interviews', manage, (ctx) => created(ctx, interviews.createInterview(ctx.body)));
  app.patch('/api/interviews/:id/reschedule', manage, (ctx) => ({
    status: 200,
    body: interviews.reschedule(ctx.params.id, ctx.body),
  }));
  app.post('/api/interviews/:id/status', manage, (ctx) => ({
    status: 200,
    body: interviews.transitionInterview(ctx.params.id, ctx.body?.status),
  }));
  app.post('/api/interviews/:id/panel', manage, (ctx) => ({
    status: 200,
    body: interviews.addPanelMember(ctx.params.id, ctx.body?.userId),
  }));
  app.delete('/api/interviews/:id/panel/:userId', manage, (ctx) => ({
    status: 200,
    body: interviews.removePanelMember(ctx.params.id, ctx.params.userId),
  }));
  app.get('/api/interviews/:id', (ctx) => ({ status: 200, body: interviews.getInterview(ctx.params.id) }));
}
