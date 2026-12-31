import { created } from '../http/app.js';
import { requireRoles } from '../http/middleware/rbac.js';
import { createApplicationService } from '../services/application-service.js';

export function registerApplicationRoutes(app) {
  const applications = createApplicationService({ store: app.context.store });
  app.context.services.applications = applications;
  const manage = [requireRoles('admin', 'recruiter')];

  app.get('/api/applications', (ctx) => ({ status: 200, body: applications.listApplications(ctx.query) }));
  app.post('/api/applications', manage, (ctx) => created(ctx, applications.createApplication(ctx.body)));
  app.get('/api/applications/:id', (ctx) => ({ status: 200, body: applications.getApplication(ctx.params.id) }));
}
