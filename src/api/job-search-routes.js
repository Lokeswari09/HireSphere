import { createJobSearchService } from '../services/job-search-service.js';

export function registerJobSearchRoutes(app) {
  const search = createJobSearchService({ store: app.context.store });
  app.context.services.jobSearch = search;
  app.get('/api/jobs/search', (ctx) => ({
    status: 200,
    body: { items: search.search(ctx.query, { limit: ctx.query.limit }) },
  }));
}
