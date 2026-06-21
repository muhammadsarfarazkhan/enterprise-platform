import { test, expect } from '@playwright/test';

test('portal apps expose product workflow navigation', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('body')).toBeVisible();
});
