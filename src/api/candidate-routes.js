import { created, noContent } from '../http/app.js';
import { requireRoles } from '../http/middleware/rbac.js';
import { createCandidateService } from '../services/candidate-service.js';

export function registerCandidateRoutes(app) {
  const candidates = createCandidateService({ store: app.context.store });
  app.context.services.candidates = candidates;
  const manage = [requireRoles('admin', 'recruiter')];

  app.get('/api/candidates', (ctx) => ({ status: 200, body: { items: candidates.listCandidates(ctx.query) } }));
  app.post('/api/candidates', manage, (ctx) => created(ctx, candidates.createCandidate(ctx.body)));
  app.post('/api/candidates/:id/tags', manage, (ctx) => ({
    status: 200,
    body: candidates.addTags(ctx.params.id, ctx.body?.tags),
  }));
  app.delete('/api/candidates/:id/tags/:tag', manage, (ctx) => ({
    status: 200,
    body: candidates.removeTag(ctx.params.id, ctx.params.tag),
  }));
  app.get('/api/candidates/:id', (ctx) => ({ status: 200, body: candidates.getCandidate(ctx.params.id) }));
  app.patch('/api/candidates/:id', manage, (ctx) => ({
    status: 200,
    body: candidates.updateCandidate(ctx.params.id, ctx.body),
  }));
  app.delete('/api/candidates/:id', manage, (ctx) => {
    candidates.removeCandidate(ctx.params.id);
    return noContent(ctx);
  });
}
