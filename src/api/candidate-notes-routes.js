import { created } from '../http/app.js';
import { requireRoles } from '../http/middleware/rbac.js';
import { createCandidateNotesService } from '../services/candidate-notes-service.js';

export function registerCandidateNotesRoutes(app) {
  const service = createCandidateNotesService({ store: app.context.store });
  app.context.services.candidateNotes = service;
  const manage = [requireRoles('admin', 'recruiter', 'manager')];

  app.get('/api/candidates/:id/notes', (ctx) => ({ status: 200, body: { items: service.listNotes(ctx.params.id) } }));
  app.post('/api/candidates/:id/notes', manage, (ctx) => created(ctx, service.addNote({
    candidateId: ctx.params.id,
    body: ctx.body?.body,
    authorId: ctx.user?.id,
  })));
}
