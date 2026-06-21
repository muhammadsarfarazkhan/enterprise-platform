import { test, expect } from '@playwright/test';

const adminUrl = process.env.E2E_ADMIN_URL ?? 'http://localhost:3000';

test.describe('admin portal smoke', () => {
  test('dashboard shell renders key modules', async ({ page }) => {
    await page.goto(adminUrl);
    await expect(page.getByText(/Enterprise Admin/i)).toBeVisible();
    await expect(page.getByText(/Bookings/i)).toBeVisible();
    await expect(page.getByText(/Warranty/i)).toBeVisible();
    await expect(page.getByText(/Payments/i)).toBeVisible();
  });
});
