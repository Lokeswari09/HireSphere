import { filterBy, matchesText, paginate, sortBy } from '../core/query.js';

export function createEmployeeDirectoryService({ store }) {
  return {
    search(query = {}) {
      let items = store.collection('employees').list();
      items = filterBy(items, {
        departmentId: query.departmentId,
        status: query.status,
        employmentType: query.employmentType,
      });
      items = items.filter((item) => matchesText(item, ['fullName', 'email', 'jobTitle'], query.q ?? query.query));
      items = sortBy(items, query.sort ?? 'fullName', query.order ?? 'asc');
      return paginate(items, query);
    },
  };
}
