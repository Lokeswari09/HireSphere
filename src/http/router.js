export function createRouter() {
  const routes = [];

  function specificity(route) {
    return route.segments.reduce((sum, segment) => sum + (segment.startsWith(':') ? 0 : 1), 0);
  }

  function add(method, pattern, handler, { middleware = [] } = {}) {
    routes.push({
      method: method.toUpperCase(),
      segments: pattern.split('/').filter(Boolean),
      handler,
      middleware,
    });
    routes.sort((a, b) => specificity(b) - specificity(a));
  }

  function match(method, pathname) {
    const parts = pathname.split('/').filter(Boolean);
    for (const route of routes) {
      if (route.method !== method.toUpperCase() || route.segments.length !== parts.length) continue;
      const params = {};
      let matched = true;
      for (let i = 0; i < parts.length; i += 1) {
        const segment = route.segments[i];
        if (segment.startsWith(':')) {
          params[segment.slice(1)] = decodeURIComponent(parts[i]);
        } else if (segment !== parts[i]) {
          matched = false;
          break;
        }
      }
      if (matched) return { route, params };
    }
    return null;
  }

  return { add, match, routes };
}
