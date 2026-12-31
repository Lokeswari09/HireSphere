export function parsePagination(query = {}) {
  const requestedPage = Number.parseInt(query.page ?? '1', 10);
  const requestedSize = Number.parseInt(query.pageSize ?? '20', 10);
  const page = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const pageSize = Number.isFinite(requestedSize) ? Math.min(Math.max(requestedSize, 1), 100) : 20;
  return { page, pageSize, offset: (page - 1) * pageSize };
}

export function paginate(items, query = {}) {
  const { page, pageSize, offset } = parsePagination(query);
  const total = items.length;
  return {
    items: items.slice(offset, offset + pageSize),
    page,
    pageSize,
    total,
    totalPages: Math.ceil(total / pageSize),
    hasMore: offset + pageSize < total,
  };
}

export function sortBy(items, sort = null, order = 'asc') {
  if (!sort) return [...items];
  const direction = String(order).toLowerCase() === 'desc' ? -1 : 1;
  return [...items].sort((a, b) => {
    const left = a[sort];
    const right = b[sort];
    if (left === right) return 0;
    if (left === undefined || left === null) return 1;
    if (right === undefined || right === null) return -1;
    if (typeof left === 'string' && typeof right === 'string') {
      return left.localeCompare(right) * direction;
    }
    return (left < right ? -1 : 1) * direction;
  });
}

export function filterBy(items, filters = {}) {
  return items.filter((item) =>
    Object.entries(filters).every(([key, value]) => value === undefined || value === '' || item[key] === value)
  );
}

export function matchesText(item, fields, needle) {
  if (!needle) return true;
  const term = String(needle).trim().toLowerCase();
  if (!term) return true;
  return fields.some((field) => {
    const value = item[field];
    if (Array.isArray(value)) return value.some((entry) => String(entry).toLowerCase().includes(term));
    return value != null && String(value).toLowerCase().includes(term);
  });
}
