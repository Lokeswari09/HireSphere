import fs from 'node:fs';
import path from 'node:path';
import { createRepository } from './repository.js';
import { createClock } from '../core/clock.js';

export function createStore({ clock = createClock(), persistPath = null } = {}) {
  const collections = new Map();

  function collection(name) {
    if (!collections.has(name)) {
      collections.set(name, createRepository({ name, clock, prefix: name.slice(0, 3) }));
    }
    return collections.get(name);
  }

  function snapshot() {
    const data = {};
    for (const [name, repo] of collections) data[name] = repo.list();
    return { version: 1, savedAt: clock.iso(), collections: data };
  }

  function restore(data) {
    if (!data || typeof data !== 'object' || !data.collections) {
      throw new Error('Invalid snapshot format');
    }
    for (const [name, items] of Object.entries(data.collections)) {
      if (!Array.isArray(items)) throw new Error(`Invalid collection in snapshot: ${name}`);
      collection(name).loadAll(items);
    }
    return snapshot();
  }

  function load() {
    if (!persistPath || !fs.existsSync(persistPath)) return false;
    const parsed = JSON.parse(fs.readFileSync(persistPath, 'utf8'));
    restore(parsed);
    return true;
  }

  function flush() {
    if (!persistPath) return false;
    fs.mkdirSync(path.dirname(persistPath), { recursive: true });
    const temp = `${persistPath}.${process.pid}.tmp`;
    fs.writeFileSync(temp, JSON.stringify(snapshot(), null, 2), 'utf8');
    fs.renameSync(temp, persistPath);
    return true;
  }

  return { collection, snapshot, restore, load, flush, names: () => [...collections.keys()] };
}
