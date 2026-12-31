import { createCandidatePrivacyService, PRIVACY_ROLES } from '../services/candidate-privacy-service.js';

export function registerCandidatePrivacyRoutes(app) {
  const service = createCandidatePrivacyService({ store: app.context.store });
  app.context.services.candidatePrivacy = service;

  app.get('/api/candidates/:id/export', (ctx) => {
    const data = service.exportCandidate(ctx.params.id);
    ctx.response = {
      status: 200,
      headers: {
        ...ctx.responseHeaders,
        'content-type': 'application/json; charset=utf-8',
        'content-disposition': `attachment; filename="candidate-${ctx.params.id}.json"`,
      },
      body: data,
    };
    return ctx.response;
  });
  app.post('/api/candidates/:id/anonymize', PRIVACY_ROLES, (ctx) => ({
    status: 200,
    body: service.anonymizeCandidate(ctx.params.id),
  }));
}
