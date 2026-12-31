import { ValidationError } from '../core/errors.js';

export const OFFBOARDING_TASKS = Object.freeze([
  'access_revoked', 'assets_returned', 'knowledge_transfer', 'final_payroll', 'exit_interview',
]);

export function createOffboardingService({ store }) {
  const repo = () => store.collection('offboarding_records');
  return {
    start(employeeId, input = {}) {
      const employee = store.collection('employees').get(employeeId);
      const existing = repo().findWhere((r) => r.employeeId === employeeId)[0];
      if (existing) return existing;
      const lastDay = input.lastDay ?? null;
      if (lastDay && (typeof lastDay !== 'string' || Number.isNaN(Date.parse(lastDay)))) {
        throw new ValidationError('Invalid last day', { lastDay: 'must be a valid ISO date' });
      }
      return repo().insert({
        employeeId,
        lastDay,
        reason: typeof input.reason === 'string' ? input.reason.trim() : '',
        tasks: OFFBOARDING_TASKS.map((key) => ({ key, done: false })),
        completed: 0,
        total: OFFBOARDING_TASKS.length,
        status: 'in_progress',
      });
    },
    get(employeeId) {
      store.collection('employees').get(employeeId);
      return repo().findWhere((r) => r.employeeId === employeeId)[0] ?? null;
    },
    toggle(employeeId, key, done = true) {
      if (!OFFBOARDING_TASKS.includes(key)) {
        throw new ValidationError('Unknown offboarding task', { key: `must be one of: ${OFFBOARDING_TASKS.join(', ')}` });
      }
      const existing = this.get(employeeId);
      if (!existing) throw new ValidationError('Offboarding has not been started', { employeeId: 'no record' });
      const tasks = existing.tasks.map((task) => (task.key === key ? { ...task, done: Boolean(done) } : task));
      const completed = tasks.filter((t) => t.done).length;
      return repo().update(existing.id, {
        tasks,
        completed,
        status: completed === tasks.length ? 'complete' : 'in_progress',
      }, existing.version);
    },
    summary() {
      return store.collection('employees').list().map((employee) => {
        const record = this.get(employee.id);
        return {
          employeeId: employee.id,
          fullName: employee.fullName,
          status: employee.status,
          offboarding: record ? { status: record.status, completed: record.completed, total: record.total } : null,
        };
      });
    },
  };
}
