import path from 'node:path';

const ENVIRONMENTS = new Set(['development', 'test', 'production']);

export function loadConfig(env = process.env) {
  const nodeEnv = env.NODE_ENV ?? 'development';
  if (!ENVIRONMENTS.has(nodeEnv)) {
    throw new Error(`Unsupported NODE_ENV: ${nodeEnv}`);
  }

  const port = Number(env.PORT ?? 3000);
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new Error('PORT must be an integer between 0 and 65535');
  }

  const maxBodyBytes = Number(env.MAX_BODY_BYTES ?? 1024 * 1024);
  if (!Number.isInteger(maxBodyBytes) || maxBodyBytes < 1024) {
    throw new Error('MAX_BODY_BYTES must be at least 1024');
  }

  const sessionSecret = env.SESSION_SECRET ?? 'dev-only-insecure-secret-change-me';
  if (nodeEnv === 'production' && sessionSecret.length < 32) {
    throw new Error('SESSION_SECRET must be at least 32 characters in production');
  }

  const corsOrigins = (env.CORS_ORIGINS ?? 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  return {
    nodeEnv,
    port,
    dataDir: path.resolve(env.DATA_DIR ?? path.join(process.cwd(), 'data')),
    persist: env.PERSIST_DATA === 'true',
    sessionSecret,
    corsOrigins,
    maxBodyBytes,
    rateLimitMax: Number(env.RATE_LIMIT_MAX ?? 120),
    rateLimitWindowMs: Number(env.RATE_LIMIT_WINDOW_MS ?? 60_000),
  };
}
