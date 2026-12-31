import test from 'node:test';
import assert from 'node:assert/strict';
import { createLogger, redactSensitive } from '../../src/core/logger.js';
import { createClock } from '../../src/core/clock.js';

test('emits structured JSON with deterministic timestamps', () => {
  const lines = [];
  const logger = createLogger({
    sink: (line) => lines.push(line),
    clock: createClock('2026-01-01T00:00:00.000Z'),
  });
  logger.info('server started', { port: 3000 });
  assert.equal(lines.length, 1);
  assert.deepEqual(JSON.parse(lines[0]), {
    timestamp: '2026-01-01T00:00:00.000Z',
    level: 'info',
    message: 'server started',
    port: 3000,
  });
});

test('filters levels below threshold', () => {
  const lines = [];
  const logger = createLogger({ level: 'warn', sink: (line) => lines.push(line) });
  logger.debug('ignored');
  logger.info('ignored');
  logger.warn('kept');
  assert.equal(lines.length, 1);
  assert.equal(JSON.parse(lines[0]).message, 'kept');
});

test('redacts nested sensitive fields', () => {
  const redacted = redactSensitive({ user: { password: 'hunter2' }, items: [{ token: 'abc' }] });
  assert.equal(redacted.user.password, '[REDACTED]');
  assert.equal(redacted.items[0].token, '[REDACTED]');
  assert.equal(JSON.stringify(redacted).includes('hunter2'), false);
});
