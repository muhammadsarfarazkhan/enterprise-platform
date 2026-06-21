import { test, expect } from '@playwright/test';

test('admin dashboard loads core navigation', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText(/Enterprise SaaS/i)).toBeVisible();
  await expect(page.getByText(/Bookings/i)).toBeVisible();
  await expect(page.getByText(/Warranties/i)).toBeVisible();
});
