import { createApplication } from '../src/app.js';

let counter = 0;

export async function createTestContext(role = 'admin', options = {}) {
  counter += 1;
  const app = createApplication({ env: { NODE_ENV: 'test' }, ...options });
  const response = await app.handle({
    method: 'POST',
    path: '/api/auth/register',
    body: {
      name: `Test ${role}`,
      email: `test-${role}-${counter}@example.com`,
      password: 'strong-password-1',
      role,
    },
  });
  if (response.status !== 201) throw new Error(`Test registration failed: ${JSON.stringify(response.body)}`);
  return {
    app,
    token: response.body.token,
    headers: { authorization: `Bearer ${response.body.token}` },
  };
}
