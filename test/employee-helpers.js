let seq = 0;

export async function seedEmployee(app, headers, overrides = {}) {
  seq += 1;
  const dept = await app.handle({
    method: 'POST', path: '/api/departments', headers,
    body: { name: `Engineering ${seq}` },
  });
  const payload = {
    fullName: `Employee ${seq}`,
    email: `employee-${seq}@example.com`,
    departmentId: dept.body.id,
    jobTitle: 'Software Engineer',
    startDate: '2026-01-15',
    employmentType: 'full_time',
    ...overrides,
  };
  const employee = await app.handle({ method: 'POST', path: '/api/employees', headers, body: payload });
  return { dept: dept.body, employee: employee.body };
}
