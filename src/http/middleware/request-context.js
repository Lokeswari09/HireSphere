export function createRequestContextMiddleware({ logger, clock = null }) {
  return async function requestContext(ctx) {
    const start = clock ? clock.timestamp() : Date.now();
    ctx.state.requestStart = start;
    ctx.state.finalize = (status) => {
      const duration = (clock ? clock.timestamp() : Date.now()) - start;
      ctx.responseHeaders['x-response-time-ms'] = String(duration);
      logger.info('http request', {
        requestId: ctx.requestId,
        method: ctx.method,
        path: ctx.path,
        status,
        durationMs: duration,
        userId: ctx.user?.id ?? null,
      });
    };
  };
}
