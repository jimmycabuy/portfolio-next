import { expect, test } from '@playwright/test';

test('the header name and subtitle are both part of the home link', async ({ page }) => {
  for (const text of ['Jimmy Cabuy', 'Front-end / UI']) {
    await page.goto('/projects');
    const brand = page.getByRole('banner').getByRole('link', { name: /Jimmy Cabuy/ });
    await brand.getByText(text, { exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Jimmy Cabuy', level: 1 })).toBeVisible();
  }
});

test('the mobile dialog keeps the header rule and toggle in the same position', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'Mobile dialog only');
  await page.goto('/projects');
  const header = page.getByRole('banner');
  const menu = header.getByRole('button', { name: 'Menu' });
  const buttonBefore = await menu.boundingBox();
  const headerBefore = await header.boundingBox();
  expect(buttonBefore).not.toBeNull();
  expect(headerBefore).not.toBeNull();

  await menu.click();
  const dialog = page.getByRole('dialog', { name: 'Navigation' });
  const close = dialog.getByRole('button', { name: 'Close' });
  await expect(close).toBeFocused();
  const buttonAfter = await close.boundingBox();
  const dialogHeader = await close.evaluate((button) => {
    const row = button.parentElement!;
    const box = row.getBoundingClientRect();
    return { x: box.x, y: box.y, width: box.width, height: box.height };
  });
  const assertAligned = (
    before: NonNullable<typeof headerBefore>,
    after: NonNullable<typeof headerBefore>,
  ) => {
    for (const key of ['x', 'y', 'width', 'height'] as const) {
      expect(Math.abs(before[key] - after[key])).toBeLessThan(1);
    }
  };
  assertAligned(buttonBefore!, buttonAfter!);
  assertAligned(headerBefore!, dialogHeader);

  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(menu).toBeFocused();
});

test('hides the mobile toggle focus ring only for touch activation', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Touch menu only');
  await page.goto('/projects');
  const menu = page.getByRole('banner').getByRole('button', { name: 'Menu' });
  const dialog = page.getByRole('dialog', { name: 'Navigation' });
  const close = dialog.getByRole('button', { name: 'Close' });

  await menu.tap();
  await expect(close).toBeFocused();
  await expect(close).toHaveCSS('outline-style', 'none');
  await close.tap();
  await expect(menu).toBeFocused();
  await expect(menu).toHaveCSS('outline-style', 'none');

  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await expect(menu).toBeFocused();
  await expect(menu).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Enter');
  await expect(close).toBeFocused();
  await expect(close).toHaveCSS('outline-style', 'solid');
});
