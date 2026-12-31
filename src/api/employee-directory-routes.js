import { createEmployeeDirectoryService } from '../services/employee-directory-service.js';

export function registerEmployeeDirectoryRoutes(app) {
  const service = createEmployeeDirectoryService({ store: app.context.store });
  app.context.services.employeeDirectory = service;
  app.get('/api/employees/directory', (ctx) => ({ status: 200, body: service.search(ctx.query) }));
}
