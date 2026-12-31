import { created, noContent } from '../http/app.js';
import { requireRoles } from '../http/middleware/rbac.js';
import { createJobService } from '../services/job-service.js';

export function registerJobRoutes(app) {
  const jobs = createJobService({ store: app.context.store, clock: app.context.clock });
  app.context.services.jobs = jobs;
  const manage = [requireRoles('admin', 'recruiter', 'manager')];

  app.get('/api/jobs', (ctx) => ({ status: 200, body: jobs.listJobs(ctx.query) }));
  app.post('/api/jobs', manage, (ctx) => created(ctx, jobs.createJob(ctx.body)));
  app.get('/api/jobs/slug/:slug', (ctx) => {
    const job = jobs.getBySlug(ctx.params.slug);
    if (!job) return { status: 404, body: { error: { code: 'NOT_FOUND', message: 'Job not found' } } };
    return { status: 200, body: job };
  });
  app.post('/api/jobs/:id/publish', manage, (ctx) => ({ status: 200, body: jobs.publishJob(ctx.params.id) }));
  app.post('/api/jobs/:id/close', manage, (ctx) => ({ status: 200, body: jobs.closeJob(ctx.params.id) }));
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
