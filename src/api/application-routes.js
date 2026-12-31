import { created } from '../http/app.js';
import { requireRoles } from '../http/middleware/rbac.js';
import { createApplicationService } from '../services/application-service.js';

export function registerApplicationRoutes(app) {
  const applications = createApplicationService({ store: app.context.store });
  app.context.services.applications = applications;
  const manage = [requireRoles('admin', 'recruiter')];

  app.post('/api/applications/bulk-transition', manage, (ctx) => ({
    status: 200,
    body: { items: applications.bulkTransition(ctx.body?.ids, ctx.body?.status, { actorId: ctx.user?.id }) },
  }));
  app.get('/api/applications', (ctx) => ({ status: 200, body: applications.listApplications(ctx.query) }));
  app.post('/api/applications', manage, (ctx) => created(ctx, applications.createApplication(ctx.body)));
  app.post('/api/applications/:id/transition', manage, (ctx) => ({
    status: 200,
    body: applications.transitionApplication(ctx.params.id, ctx.body?.status, {
      note: ctx.body?.note,
      actorId: ctx.user?.id,
    }),
  }));
  app.get('/api/applications/:id/events', (ctx) => ({
    status: 200,
    body: { items: applications.listEvents(ctx.params.id) },
  }));
  app.get('/api/applications/:id', (ctx) => ({ status: 200, body: applications.getApplication(ctx.params.id) }));
}
