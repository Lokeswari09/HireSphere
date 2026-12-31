import test from 'node:test';
import assert from 'node:assert/strict';
import { loadConfig } from '../../src/core/config.js';

test('loads safe development defaults', () => {
  const config = loadConfig({});
  assert.equal(config.nodeEnv, 'development');
  assert.equal(config.port, 3000);
  assert.equal(config.persist, false);
  assert.deepEqual(config.corsOrigins, ['http://localhost:5173']);
});

test('parses custom settings', () => {
  const config = loadConfig({
    NODE_ENV: 'development',
    PORT: '8080',
    DATA_DIR: '/tmp/hiresphere',
    PERSIST_DATA: 'true',
    CORS_ORIGINS: 'https://a.example, https://b.example',
    RATE_LIMIT_MAX: '25',
  });
  assert.equal(config.port, 8080);
  assert.equal(config.persist, true);
  assert.deepEqual(config.corsOrigins, ['https://a.example', 'https://b.example']);
  assert.equal(config.rateLimitMax, 25);
});

test('rejects bad ports and weak production secrets', () => {
  assert.throws(() => loadConfig({ PORT: 'abc' }), /PORT/);
  assert.throws(() => loadConfig({ NODE_ENV: 'staging' }), /NODE_ENV/);
  assert.throws(() => loadConfig({ NODE_ENV: 'production', SESSION_SECRET: 'short' }), /SESSION_SECRET/);
});
