import { test, expect, request } from '@playwright/test';

const apiUrl = process.env.E2E_API_URL ?? 'http://localhost:4000/api/v1';

test.describe('critical backend launch flow', () => {
  test('admin payment charge is idempotent', async () => {
    const api = await request.newContext({ baseURL: apiUrl });
    const login = await api.post('/auth/login', { data: { email: 'admin@protectgroup-platform.com', password: 'Password123!' } });
    const { accessToken } = await login.json();
    const key = `pw-${Date.now()}`;

    const first = await api.post('/payments/charge', {
      headers: { Authorization: `Bearer ${accessToken}`, 'Idempotency-Key': key },
      data: { provider: 'local', amount: 99, currency: 'USD' },
    });
    const second = await api.post('/payments/charge', {
      headers: { Authorization: `Bearer ${accessToken}`, 'Idempotency-Key': key },
      data: { provider: 'local', amount: 99, currency: 'USD' },
    });

    expect(first.ok()).toBeTruthy();
    expect(second.ok()).toBeTruthy();
    expect((await second.json()).id).toEqual((await first.json()).id);
    await api.dispose();
  });
});
