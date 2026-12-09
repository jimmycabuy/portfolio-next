import { expect, test } from '@playwright/test';

test('updates the footer year without a reload or redeployment', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-31T22:59:30Z') });
  await page.goto('/');

  const footer = page.getByRole('contentinfo');
  await expect(footer).toContainText('Jimmy Cabuy · Brussels, BE · 2026');

  await page.clock.fastForward(61_000);
  await expect(footer).toContainText('Jimmy Cabuy · Brussels, BE · 2027');
});
