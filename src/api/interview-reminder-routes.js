import { created } from '../http/app.js';
import { requireRoles } from '../http/middleware/rbac.js';
import { createInterviewReminderService } from '../services/interview-reminder-service.js';

export function registerInterviewReminderRoutes(app) {
  const service = createInterviewReminderService({ store: app.context.store, clock: app.context.clock });
  app.context.services.interviewReminders = service;
  const manage = [requireRoles('admin', 'recruiter', 'manager', 'interviewer')];

  app.get('/api/interviews/upcoming', (ctx) => ({
    status: 200,
    body: { items: service.upcoming({ withinMinutes: ctx.query.withinMinutes, interviewerId: ctx.query.interviewerId }) },
  }));
  app.post('/api/interviews/:id/reminder', manage, (ctx) => created(ctx, service.recordReminder(ctx.params.id, ctx.body?.channel)));
  app.get('/api/interviews/:id/reminders', (ctx) => ({ status: 200, body: { items: service.listReminders(ctx.params.id) } }));
}
