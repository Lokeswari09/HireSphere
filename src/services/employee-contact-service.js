import { validateContactInput } from '../domain/employee-contact.js';

export function createEmployeeContactService({ store }) {
  const repo = () => store.collection('employee_contacts');
  return {
    get(employeeId) {
      store.collection('employees').get(employeeId);
      return repo().findWhere((c) => c.employeeId === employeeId)[0] ?? { employeeId, phone: '', address: '', emergencyContact: null };
    },
    update(employeeId, input) {
      store.collection('employees').get(employeeId);
      const data = validateContactInput(input);
      const existing = repo().findWhere((c) => c.employeeId === employeeId)[0];
      const merged = { ...(existing ?? { employeeId }), ...data };
      if (existing) return repo().update(existing.id, data, existing.version);
      return repo().insert(merged);
    },
  };
}
