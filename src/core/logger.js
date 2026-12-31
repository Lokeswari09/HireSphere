import { createClock } from './clock.js';

const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 };
const REDACTED_KEYS = new Set(['password', 'secret', 'token', 'authorization', 'cookie', 'apikey']);

export function redactSensitive(value) {
  if (Array.isArray(value)) return value.map(redactSensitive);
  if (value && typeof value === 'object') {
    const out = {};
    for (const [key, entry] of Object.entries(value)) {
      out[key] = REDACTED_KEYS.has(key.toLowerCase()) ? '[REDACTED]' : redactSensitive(entry);
    }
    return out;
  }
  return value;
}

export function createLogger({ level = 'info', sink = (line) => console.log(line), clock = createClock() } = {}) {
  const threshold = LEVELS[level] ?? LEVELS.info;
  function write(levelName, message, meta = {}) {
    if ((LEVELS[levelName] ?? 0) < threshold) return;
    const record = redactSensitive({
      timestamp: clock.iso(),
      level: levelName,
      message,
      ...meta,
    });
    sink(JSON.stringify(record));
  }
  return {
    debug: (message, meta) => write('debug', message, meta),
    info: (message, meta) => write('info', message, meta),
    warn: (message, meta) => write('warn', message, meta),
    error: (message, meta) => write('error', message, meta),
    child(context) {
      return {
        debug: (message, meta) => write('debug', message, { ...context, ...meta }),
        info: (message, meta) => write('info', message, { ...context, ...meta }),
        warn: (message, meta) => write('warn', message, { ...context, ...meta }),
        error: (message, meta) => write('error', message, { ...context, ...meta }),
      };
    },
  };
}
