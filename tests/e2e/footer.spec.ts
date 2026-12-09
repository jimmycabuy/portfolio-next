import { expect, test } from '@playwright/test';

test('shows the current browser year without a redeployment', async ({ page }) => {
  const footer = page.getByRole('contentinfo');

  await page.clock.setFixedTime(new Date('2026-12-30T12:00:00Z'));
  await page.goto('/');
  await expect(footer).toContainText('Jimmy Cabuy · Brussels, BE · 2026');

  await page.clock.setFixedTime(new Date('2027-01-02T12:00:00Z'));
  await page.reload();
  await expect(footer).toContainText('Jimmy Cabuy · Brussels, BE · 2027');
});
