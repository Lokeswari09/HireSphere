import http from 'node:http';
import { createRouter } from './router.js';
import { createId } from '../core/ids.js';
import { toErrorEnvelope, ValidationError, NotFoundError } from '../core/errors.js';
import { HTTP_STATUS } from '../core/constants.js';

export function json(ctx, status, body) {
  const finalize = ctx.state?.finalize;
  if (finalize) finalize(status);
  ctx.response = { status, headers: { ...ctx.responseHeaders, 'content-type': 'application/json; charset=utf-8' }, body };
  return ctx.response;
}

export function created(ctx, body) {
  return json(ctx, HTTP_STATUS.CREATED, body);
}

export function noContent(ctx) {
  return json(ctx, HTTP_STATUS.NO_CONTENT, null);
}

export function createApp({ context, middleware = [] } = {}) {
  const router = createRouter();
  const appContext = { ...context, router };
  const plugins = [...middleware];

  appContext.use = (fn) => {
    plugins.push(fn);
    return appContext;
  };
  appContext.get = (pattern, handler, opts) => {
    router.add('GET', pattern, handler, opts);
    return appContext;
  };
  appContext.post = (pattern, handler, opts) => {
    router.add('POST', pattern, handler, opts);
    return appContext;
  };
  appContext.patch = (pattern, handler, opts) => {
    router.add('PATCH', pattern, handler, opts);
    return appContext;
  };
  appContext.put = (pattern, handler, opts) => {
    router.add('PUT', pattern, handler, opts);
    return appContext;
  };
  appContext.delete = (pattern, handler, opts) => {
    router.add('DELETE', pattern, handler, opts);
    return appContext;
  };

  async function handle(input = {}) {
    const requestId = input.headers?.['x-request-id'] || createId('req');
    const url = new URL(input.path ?? '/', 'http://localhost');
    const ctx = {
      ...appContext,
      requestId,
      method: (input.method ?? 'GET').toUpperCase(),
      path: url.pathname,
      query: Object.fromEntries(url.searchParams.entries()),
      params: {},
      headers: { ...(input.headers ?? {}) },
      state: {},
      rawBody: input.rawBody ?? input.body,
      body: undefined,
      user: null,
      responseHeaders: { 'x-request-id': requestId },
      response: null,
    };

    try {
      for (const fn of plugins) {
        await fn(ctx);
        if (ctx.response) return ctx.response;
      }
      if (ctx.rawBody !== undefined && ctx.rawBody !== null && ctx.rawBody !== '') {
        if (typeof ctx.rawBody === 'string') {
          try {
            ctx.body = JSON.parse(ctx.rawBody);
          } catch {
            throw new ValidationError('Request body must be valid JSON');
          }
        } else {
          ctx.body = ctx.rawBody;
        }
      }
      const matched = router.match(ctx.method, ctx.path);
      if (!matched) throw new NotFoundError('Route', `${ctx.method} ${ctx.path}`);
      ctx.params = matched.params;
      for (const fn of matched.route.middleware) await fn(ctx);
      const result = await matched.route.handler(ctx);
      if (ctx.response) return ctx.response;
      if (result === undefined || result === null) return json(ctx, HTTP_STATUS.OK, null);
      if (result && typeof result === 'object' && 'status' in result && 'body' in result) {
        return json(ctx, result.status, result.body);
      }
      return json(ctx, HTTP_STATUS.OK, result);
    } catch (error) {
      const envelope = toErrorEnvelope(error, requestId);
      appContext.logger.error('request failed', { requestId, code: envelope.body.error.code, method: ctx.method, path: ctx.path });
      return json(ctx, envelope.status, envelope.body);
    }
  }

  function listen(port = appContext.config.port) {
    const server = http.createServer(async (req, res) => {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      const rawBody = chunks.length ? Buffer.concat(chunks).toString('utf8') : undefined;
      const response = await handle({ method: req.method, path: req.url, headers: req.headers, rawBody });
      res.writeHead(response.status, response.headers);
      res.end(response.body === null ? '' : JSON.stringify(response.body));
    });
    return new Promise((resolve) => server.listen(port, () => resolve(server)));
  }

  return {
    context: appContext,
    handle,
    listen,
    router,
    use: appContext.use,
    get: appContext.get,
    post: appContext.post,
    patch: appContext.patch,
    put: appContext.put,
    delete: appContext.delete,
  };
}
