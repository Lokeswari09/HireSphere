import { createId } from '../core/ids.js';
import { createClock } from '../core/clock.js';
import { ConflictError, NotFoundError } from '../core/errors.js';

export function createRepository({ name, clock = createClock(), prefix = name.slice(0, 3) } = {}) {
  const records = new Map();

  function stamp(record, timestamp, isNew) {
    return {
      ...record,
      version: isNew ? 1 : record.version + 1,
      createdAt: isNew ? timestamp : record.createdAt,
      updatedAt: timestamp,
    };
  }

  return {
    name,
    insert(data, id = createId(prefix)) {
      if (records.has(id)) throw new ConflictError(`${name} already exists: ${id}`);
      const record = stamp({ ...data, id }, clock.iso(), true);
      records.set(id, record);
      return { ...record };
    },
    get(id) {
      const record = records.get(id);
      if (!record) throw new NotFoundError(name, id);
      return { ...record };
    },
    find(id) {
      return records.has(id) ? { ...records.get(id) } : null;
    },
    list() {
      return [...records.values()].map((record) => ({ ...record }));
    },
    findWhere(predicate) {
      return [...records.values()].filter(predicate).map((record) => ({ ...record }));
    },
    update(id, patch, expectedVersion = null) {
      const current = records.get(id);
      if (!current) throw new NotFoundError(name, id);
      if (expectedVersion !== null && current.version !== expectedVersion) {
        throw new ConflictError(`${name} was modified concurrently`, { currentVersion: current.version });
      }
      const { id: _ignored, version: _v, createdAt: _c, updatedAt: _u, ...cleanPatch } = patch;
      const updated = stamp({ ...current, ...cleanPatch }, clock.iso(), false);
      records.set(id, updated);
      return { ...updated };
    },
    remove(id, expectedVersion = null) {
      const current = records.get(id);
      if (!current) throw new NotFoundError(name, id);
      if (expectedVersion !== null && current.version !== expectedVersion) {
        throw new ConflictError(`${name} was modified concurrently`, { currentVersion: current.version });
      }
      records.delete(id);
      return { ...current };
    },
    clear() {
      records.clear();
    },
    size() {
      return records.size;
    },
    loadAll(items) {
      records.clear();
      for (const item of items) records.set(item.id, { ...item });
    },
  };
}
