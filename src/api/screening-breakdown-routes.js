import { createScreeningBreakdownService } from '../services/screening-breakdown-service.js';

export function registerScreeningBreakdownRoutes(app) {
  const service = createScreeningBreakdownService({ store: app.context.store });
  app.context.services.screeningBreakdown = service;
  app.get('/api/applications/:id/screening/breakdown', (ctx) => {
    const breakdown = service.getBreakdown(ctx.params.id);
    if (!breakdown) return { status: 404, body: { error: { code: 'NOT_FOUND', message: 'Screening result not found' } } };
    return { status: 200, body: breakdown };
  });
}
