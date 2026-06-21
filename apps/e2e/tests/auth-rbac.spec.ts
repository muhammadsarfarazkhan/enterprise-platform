import { test, expect, request } from '@playwright/test';

const apiUrl = process.env.E2E_API_URL ?? 'http://localhost:4000/api/v1';

test.describe('auth and RBAC smoke', () => {
  test('admin can login and fetch protected profile', async () => {
    const api = await request.newContext({ baseURL: apiUrl });
    const login = await api.post('/auth/login', { data: { email: 'admin@protectgroup-platform.com', password: 'Password123!' } });
    expect(login.ok()).toBeTruthy();
    const body = await login.json();
    expect(body.accessToken).toBeTruthy();
    expect(['SUPER_ADMIN', 'ADMIN']).toContain(body.user.role);

    const me = await api.get('/auth/me', { headers: { Authorization: `Bearer ${body.accessToken}` } });
    expect(me.ok()).toBeTruthy();
    await api.dispose();
  });

  test('customer cannot access admin user management', async () => {
    const api = await request.newContext({ baseURL: apiUrl });
    const login = await api.post('/auth/login', { data: { email: 'customers@lockpay-services.com', password: 'Password123!' } });
    const body = await login.json();
    const users = await api.get('/users', { headers: { Authorization: `Bearer ${body.accessToken}` } });
    expect([401, 403]).toContain(users.status());
    await api.dispose();
  });
});
