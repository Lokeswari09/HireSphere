import { created } from '../http/app.js';
import { requireRoles } from '../http/middleware/rbac.js';
import { createPerformanceReviewService } from '../services/performance-review-service.js';

export function registerPerformanceReviewRoutes(app) {
  const service = createPerformanceReviewService({ store: app.context.store });
  app.context.services.performanceReviews = service;
  const manage = [requireRoles('admin', 'manager')];

  app.get('/api/employees/:id/performance', (ctx) => ({ status: 200, body: service.summary(ctx.params.id) }));
  app.get('/api/employees/:id/reviews', (ctx) => ({ status: 200, body: { items: service.list(ctx.params.id) } }));
  app.post('/api/employees/:id/reviews', manage, (ctx) => created(ctx, service.create(ctx.params.id, ctx.body)));
}
