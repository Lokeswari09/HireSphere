import { ConflictError, ValidationError } from '../core/errors.js';
import { validateDepartmentInput } from '../domain/department.js';

export function createDepartmentService({ store }) {
  const repo = () => store.collection('departments');

  function assertUniqueName(name, excludeId = null) {
    const found = repo().findWhere((dept) => dept.name.toLowerCase() === name.toLowerCase() && dept.id !== excludeId);
    if (found.length > 0) throw new ConflictError('Department name already exists', { name });
  }

  function getDepartmentSummary() {
    const employees = store.collection('employees').list();
    return repo().list().map((dept) => {
      const jobs = store.collection('jobs').findWhere((job) => job.departmentId === dept.id);
      return {
        id: dept.id,
        name: dept.name,
        headcount: employees.filter((employee) => employee.departmentId === dept.id && employee.status === 'active').length,
        openRoles: jobs.filter((job) => job.status === 'published').length,
        draftRoles: jobs.filter((job) => job.status === 'draft').length,
        totalRoles: jobs.length,
      };
    });
  }

  return {
    createDepartment(input) {
      const data = validateDepartmentInput(input);
      assertUniqueName(data.name);
      return repo().insert({
        name: data.name,
        code: data.code ?? null,
        description: data.description ?? null,
      });
    },
    getDepartment(id) {
      return repo().get(id);
    },
    listDepartments() {
      return repo().list();
    },
    getDepartmentSummary,
    updateDepartment(id, input) {
      const existing = repo().get(id);
      const expectedVersion = input?.version;
      if (typeof expectedVersion !== 'number') {
        throw new ValidationError('version is required for updates', { version: 'is required' });
      }
      const data = validateDepartmentInput(input, { partial: true });
      if (data.name) assertUniqueName(data.name, id);
      return repo().update(id, data, expectedVersion);
    },
    removeDepartment(id) {
      return repo().remove(id);
    },
  };
}
