export function createSecurityHeadersMiddleware({ nodeEnv = 'development' } = {}) {
  return async function securityHeaders(ctx) {
    Object.assign(ctx.responseHeaders, {
      'x-content-type-options': 'nosniff',
      'x-frame-options': 'DENY',
      'referrer-policy': 'no-referrer',
      'permissions-policy': 'geolocation=(), microphone=(), camera=()',
      'cache-control': 'no-store',
    });
    if (nodeEnv === 'production') {
      ctx.responseHeaders['strict-transport-security'] = 'max-age=31536000; includeSubDomains';
    }
  };
}
