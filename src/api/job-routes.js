import { created, noContent } from '../http/app.js';
import { requireRoles } from '../http/middleware/rbac.js';
import { createJobService } from '../services/job-service.js';

export function registerJobRoutes(app) {
  const jobs = createJobService({ store: app.context.store });
  app.context.services.jobs = jobs;
  const manage = [requireRoles('admin', 'recruiter', 'manager')];

  app.get('/api/jobs', (ctx) => ({ status: 200, body: jobs.listJobs(ctx.query) }));
  app.post('/api/jobs', manage, (ctx) => created(ctx, jobs.createJob(ctx.body)));
  app.get('/api/jobs/:id', (ctx) => ({ status: 200, body: jobs.getJob(ctx.params.id) }));
  app.patch('/api/jobs/:id', manage, (ctx) => ({
    status: 200,
    body: jobs.updateJob(ctx.params.id, ctx.body, ctx.headers['if-match']),
  }));
  app.delete('/api/jobs/:id', manage, (ctx) => {
    jobs.archiveJob(ctx.params.id, ctx.headers['if-match']);
    return noContent(ctx);
  });
}
