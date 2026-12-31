export function createOrgChartService({ store }) {
  const repo = () => store.collection('employees');
  return {
    directReports(id) {
      repo().get(id);
      return repo().findWhere((e) => e.managerId === id);
    },
    chain(id) {
      const start = repo().get(id);
      const chain = [start];
      const seen = new Set([start.id]);
      let cursor = start.managerId ? repo().find(start.managerId) : null;
      while (cursor && !seen.has(cursor.id)) {
        seen.add(cursor.id);
        chain.push(cursor);
        cursor = cursor.managerId ? repo().find(cursor.managerId) : null;
      }
      return chain;
    },
    tree(rootId = null) {
      const items = repo().list();
      const byParent = new Map();
      for (const item of items) {
        const key = item.managerId ?? '__root__';
        if (!byParent.has(key)) byParent.set(key, []);
        byParent.get(key).push(item);
      }
      if (rootId) {
        const root = repo().get(rootId);
        return buildNode(root, byParent, new Set());
      }
      const roots = byParent.get('__root__') ?? [];
      return roots.map((root) => buildNode(root, byParent, new Set()));
    },
  };
}

function buildNode(employee, byParent, seen) {
  const visited = new Set([...seen, employee.id]);
  const children = (byParent.get(employee.id) ?? [])
    .filter((child) => !visited.has(child.id))
    .map((child) => buildNode(child, byParent, visited));
  return {
    id: employee.id,
    fullName: employee.fullName,
    jobTitle: employee.jobTitle,
    departmentId: employee.departmentId,
    status: employee.status,
    reports: children,
  };
}
