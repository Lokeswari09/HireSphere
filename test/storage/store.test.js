import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createStore } from '../../src/storage/store.js';

test('snapshots and restores named collections', () => {
  const store = createStore();
  store.collection('jobs').insert({ title: 'Engineer' }, 'job_1');
  const snap = store.snapshot();
  store.collection('jobs').clear();
  assert.equal(store.collection('jobs').size(), 0);
  store.restore(snap);
  assert.equal(store.collection('jobs').get('job_1').title, 'Engineer');
});

test('flushes atomically and reloads data from disk', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hiresphere-store-'));
  const file = path.join(dir, 'nested', 'data.json');
  try {
    const first = createStore({ persistPath: file });
    first.collection('candidates').insert({ name: 'Ada' }, 'can_1');
    assert.equal(first.flush(), true);
    assert.equal(fs.existsSync(`${file}.tmp`), false);

    const second = createStore({ persistPath: file });
    assert.equal(second.load(), true);
    assert.equal(second.collection('candidates').get('can_1').name, 'Ada');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
