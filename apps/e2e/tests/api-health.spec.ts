import { test, expect, request } from '@playwright/test';

test('backend readiness endpoint responds', async () => {
  const api = await request.newContext({ baseURL: process.env.E2E_API_URL ?? 'http://localhost:4000/api/v1' });
  const response = await api.get('/health/live');
  expect(response.ok()).toBeTruthy();
});
