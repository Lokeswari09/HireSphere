import test from 'node:test';
import assert from 'node:assert/strict';
import { paginate, parsePagination, sortBy, filterBy, matchesText } from '../../src/core/query.js';

test('paginates with clamping and metadata', () => {
  const data = Array.from({ length: 25 }, (_, i) => ({ id: i + 1 }));
  const result = paginate(data, { page: '2', pageSize: '10' });
  assert.equal(result.items.length, 10);
  assert.equal(result.items[0].id, 11);
  assert.equal(result.totalPages, 3);
  assert.equal(result.hasMore, true);
  assert.deepEqual(parsePagination({ page: '-1', pageSize: '999' }), { page: 1, pageSize: 100, offset: 0 });
});

test('sorts ascending and descending with nulls last', () => {
  const data = [{ name: 'b' }, { name: null }, { name: 'a' }];
  assert.deepEqual(sortBy(data, 'name').map((x) => x.name), ['a', 'b', null]);
  assert.deepEqual(sortBy(data, 'name', 'desc').map((x) => x.name), ['b', 'a', null]);
});

test('filters exact matches and text fields', () => {
  const data = [{ status: 'open', skills: ['Node.js'], title: 'Engineer' }];
  assert.equal(filterBy(data, { status: 'open' }).length, 1);
  assert.equal(filterBy(data, { status: 'closed' }).length, 0);
  assert.equal(matchesText(data[0], ['title', 'skills'], 'node'), true);
});
