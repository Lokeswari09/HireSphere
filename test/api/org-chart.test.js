import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestContext } from '../helpers.js';
import { seedEmployee } from '../employee-helpers.js';

test('builds reporting hierarchy and prevents manager cycles', async () => {
  const { app, headers } = await createTestContext('admin');
  const { employee: lead } = await seedEmployee(app, headers, { fullName: 'Team Lead' });
  const { employee: member } = await seedEmployee(app, headers, { fullName: 'Team Member', managerId: lead.id });
  const report = await app.handle({
    method: 'PATCH', path: `/api/employees/${lead.id}/manager`, headers, body: { managerId: member.id },
  });
  assert.equal(report.status, 400);
  const hierarchy = await app.handle({ method: 'GET', path: `/api/employees/${member.id}/hierarchy`, headers });
  assert.equal(hierarchy.status, 200);
  assert.equal(hierarchy.body.chain.length, 2);
  assert.equal(hierarchy.body.chain[1].id, lead.id);
  const chart = await app.handle({ method: 'GET', path: `/api/employees/org-chart?rootId=${lead.id}`, headers });
  assert.equal(chart.status, 200);
  assert.equal(chart.body.roots.id, lead.id);
  assert.equal(chart.body.roots.reports[0].id, member.id);
});
