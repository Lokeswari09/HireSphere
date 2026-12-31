import { created } from '../http/app.js';
import { requireRoles } from '../http/middleware/rbac.js';
import { createCandidateResumeService } from '../services/candidate-resume-service.js';

export function registerCandidateResumeRoutes(app) {
  const service = createCandidateResumeService({ store: app.context.store });
  app.context.services.candidateResumes = service;
  const manage = [requireRoles('admin', 'recruiter')];

  app.get('/api/candidates/:id/resumes', (ctx) => ({ status: 200, body: { items: service.listResumes(ctx.params.id) } }));
  app.post('/api/candidates/:id/resumes', manage, (ctx) => created(ctx, service.addResume(ctx.params.id, ctx.body)));
}
