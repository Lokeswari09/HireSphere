import { loadConfig } from './core/config.js';
import { createClock } from './core/clock.js';
import { createLogger } from './core/logger.js';
import { createStore } from './storage/store.js';
import { createApp as createHttpApp } from './http/app.js';

export function createApplication(options = {}) {
  const config = options.config ?? loadConfig(options.env ?? {});
  const clock = options.clock ?? createClock();
  const logger = options.logger ?? createLogger({
    level: config.nodeEnv === 'test' ? 'error' : 'info',
    sink: config.nodeEnv === 'test' ? () => {} : undefined,
  });
  const persistPath = config.persist ? `${config.dataDir}/store.json` : null;
  const store = options.store ?? createStore({ clock, persistPath });
  if (config.persist) store.load();
  return createHttpApp({ context: { config, clock, logger, store } });
}
