import { ConflictError, ValidationError } from '../core/errors.js';
import { validateEmployeeInput } from '../domain/employee.js';
import { assertEmployeeTransition } from '../domain/employee-workflow.js';

export function createEmployeeService({ store }) {
  const repo = () => store.collection('employees');

  function assertReferences(data, excludeId = null) {
    store.collection('departments').get(data.departmentId);
    if (data.managerId) {
      const manager = repo().find(data.managerId);
      if (!manager || manager.id === excludeId) {
        throw new ValidationError('Invalid manager', { managerId: 'unknown employee' });
      }
    }
  }

  return {
    createEmployee(input) {
      const data = validateEmployeeInput(input);
      if (repo().findWhere((e) => e.email === data.email).length > 0) {
        throw new ConflictError('Employee email already exists', { email: data.email });
      }
      assertReferences(data);
      return repo().insert(data);
    },
    getEmployee(id) {
      return repo().get(id);
    },
    updateEmployee(id, input) {
      const existing = repo().get(id);
      const data = validateEmployeeInput(input, { partial: true });
      if (Object.keys(data).length === 0) throw new ValidationError('No fields to update');
      assertReferences({ ...existing, ...data }, id);
      if (data.email && repo().findWhere((e) => e.email === data.email && e.id !== id).length > 0) {
        throw new ConflictError('Employee email already exists', { email: data.email });
      }
      return repo().update(id, data, input.version);
    },
    transitionStatus(id, next, note = null) {
      const existing = repo().get(id);
      assertEmployeeTransition(existing.status, next);
      const updated = repo().update(id, { status: next }, existing.version);
      store.collection('employee_events').insert({
        employeeId: id,
        from: existing.status,
        to: next,
        note,
      });
      return updated;
    },
    listEvents(id) {
      repo().get(id);
      return store.collection('employee_events').findWhere((e) => e.employeeId === id);
    },
    setManager(id, managerId) {
      const existing = repo().get(id);
      const next = managerId === null || managerId === '' ? null : managerId;
      if (next === existing.id) throw new ValidationError('An employee cannot manage themselves', { managerId: 'invalid manager' });
      if (next) {
        const manager = repo().find(next);
        if (!manager) throw new ValidationError('Unknown manager', { managerId: 'unknown employee' });
        let cursor = manager;
        const seen = new Set([existing.id]);
        while (cursor) {
          if (seen.has(cursor.id)) throw new ValidationError('Manager assignment would create a reporting cycle', { managerId: 'cycle detected' });
          seen.add(cursor.id);
          cursor = cursor.managerId ? repo().find(cursor.managerId) : null;
        }
      }
      return repo().update(id, { managerId: next }, existing.version);
    },
    listEmployees(query = {}) {
      let items = repo().list();
      if (query.departmentId) items = items.filter((e) => e.departmentId === query.departmentId);
      if (query.status) items = items.filter((e) => e.status === query.status);
      return { items: items.sort((a, z) => a.fullName.localeCompare(z.fullName)) };
    },
  };
}
