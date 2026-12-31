import { buildResumeProfile } from '../domain/resume-parser.js';
import { createCandidateResumeService } from '../services/candidate-resume-service.js';

export function registerResumeProfileRoutes(app) {
  const resumes = createCandidateResumeService({ store: app.context.store });
  app.get('/api/candidates/:id/resume-profile', (ctx) => ({
    status: 200,
    body: buildResumeProfile(resumes.getLatestText(ctx.params.id)),
  }));
}
