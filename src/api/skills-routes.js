import { extractSkills, SKILL_CATALOG } from '../domain/skills.js';
import { createCandidateResumeService } from '../services/candidate-resume-service.js';

export function registerSkillsRoutes(app) {
  const resumes = createCandidateResumeService({ store: app.context.store });
  app.get('/api/skills', (ctx) => ({ status: 200, body: { items: SKILL_CATALOG.map((s) => s.name) } }));
  app.post('/api/skills/extract', (ctx) => ({ status: 200, body: { skills: extractSkills(ctx.body?.text ?? '') } }));
  app.get('/api/candidates/:id/skills', (ctx) => ({
    status: 200,
    body: { skills: extractSkills(resumes.getLatestText(ctx.params.id)) },
  }));
}
