import { createFunnelAnalyticsService } from '../services/funnel-analytics-service.js';

export function registerFunnelAnalyticsRoutes(app) {
  const service = createFunnelAnalyticsService({ store: app.context.store });
  app.context.services.funnelAnalytics = service;
  app.get('/api/analytics/funnel', (ctx) => ({ status: 200, body: service.get(ctx.query.jobId ?? null) }));
}
