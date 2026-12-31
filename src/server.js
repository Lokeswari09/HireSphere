import { createApplication } from './app.js';

const app = createApplication();
const server = await app.listen();
app.context.logger.info('HireSphere API listening', { port: server.address().port });

function shutdown() {
  app.context.store.flush();
  server.close(() => process.exit(0));
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
