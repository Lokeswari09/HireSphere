import { HTTP_STATUS } from '../../core/constants.js';

export function createCorsMiddleware({ allowedOrigins = [] } = {}) {
  const allow = new Set(allowedOrigins);
  return async function cors(ctx) {
    const origin = ctx.headers.origin;
    ctx.responseHeaders.vary = 'Origin';
    if (!origin || !allow.has(origin)) return;
    ctx.responseHeaders['access-control-allow-origin'] = origin;
    ctx.responseHeaders['access-control-allow-credentials'] = 'true';
    ctx.responseHeaders['access-control-allow-methods'] = 'GET, POST, PATCH, PUT, DELETE, OPTIONS';
    ctx.responseHeaders['access-control-allow-headers'] = 'Authorization, Content-Type, X-Request-Id';
    ctx.responseHeaders['access-control-max-age'] = '600';
    if (ctx.method === 'OPTIONS') {
      ctx.response = {
        status: HTTP_STATUS.NO_CONTENT,
        headers: { ...ctx.responseHeaders },
        body: null,
      };
    }
  };
}
