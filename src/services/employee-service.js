import { ConflictError, ValidationError } from '../core/errors.js';
import { validateEmployeeInput } from '../domain/employee.js';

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
    listEmployees(query = {}) {
      let items = repo().list();
      if (query.departmentId) items = items.filter((e) => e.departmentId === query.departmentId);
      if (query.status) items = items.filter((e) => e.status === query.status);
      return { items: items.sort((a, z) => a.fullName.localeCompare(z.fullName)) };
    },
  };
}
