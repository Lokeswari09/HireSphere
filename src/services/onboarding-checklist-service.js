import { ValidationError } from '../core/errors.js';

export const ONBOARDING_TASKS = Object.freeze([
  'contract_signed', 'it_account', 'orientation', 'payroll_setup', 'policy_ack',
]);

export function createOnboardingChecklistService({ store }) {
  const repo = () => store.collection('onboarding_checklists');
  return {
    get(employeeId) {
      store.collection('employees').get(employeeId);
      const existing = repo().findWhere((c) => c.employeeId === employeeId)[0];
      if (existing) return existing;
      return {
        employeeId,
        tasks: ONBOARDING_TASKS.map((key) => ({ key, done: false })),
        completed: 0,
        total: ONBOARDING_TASKS.length,
      };
    },
    start(employeeId) {
      const existing = repo().findWhere((c) => c.employeeId === employeeId)[0];
      if (existing) return existing;
      return repo().insert(this.get(employeeId));
    },
    toggle(employeeId, key, done = true) {
      const employee = store.collection('employees').get(employeeId);
      if (!ONBOARDING_TASKS.includes(key)) {
        throw new ValidationError('Unknown checklist task', { key: `must be one of: ${ONBOARDING_TASKS.join(', ')}` });
      }
      const existing = this.start(employeeId);
      const tasks = existing.tasks.map((task) => (task.key === key ? { ...task, done: Boolean(done) } : task));
      const completed = tasks.filter((t) => t.done).length;
      const result = repo().update(existing.id, { tasks, completed }, existing.version);
      if (completed === tasks.length && employee.status === 'onboarding') {
        store.collection('employee_events').insert({
          employeeId, from: 'onboarding', to: 'checklist_complete', note: 'All onboarding tasks completed',
        });
      }
      return result;
    },
    summary() {
      const employees = store.collection('employees').list();
      return employees.map((employee) => {
        const checklist = this.get(employee.id);
        return {
          employeeId: employee.id,
          fullName: employee.fullName,
          completed: checklist.completed,
          total: checklist.total,
          ready: checklist.completed === checklist.total,
        };
      });
    },
  };
}
