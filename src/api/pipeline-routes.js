import { createPipelineService } from '../services/pipeline-service.js';

export function registerPipelineRoutes(app) {
  const pipeline = createPipelineService({ store: app.context.store });
  app.context.services.pipeline = pipeline;

  app.get('/api/pipeline/summary', (ctx) => ({
    status: 200,
    body: pipeline.summary(ctx.query.jobId ?? null),
  }));
  app.get('/api/applications/export.csv', (ctx) => {
    ctx.response = {
      status: 200,
      headers: {
        ...ctx.responseHeaders,
        'content-type': 'text/csv; charset=utf-8',
        'content-disposition': 'attachment; filename="hiresphere-applications.csv"',
      },
      body: pipeline.exportCsv(ctx.query),
    };
    return ctx.response;
  });
}
