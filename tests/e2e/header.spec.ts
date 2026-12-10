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

test('keeps the native dialog open during its reverse-staggered exit', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 720 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/projects');
  const menu = page.getByRole('button', { name: 'Menu' });
  const dialog = page.locator('#mobile-menu');
  await menu.click();
  const close = dialog.getByRole('button', { name: 'Close' });
  await expect(close).toBeFocused();
  const result = await close.evaluate((button: HTMLButtonElement) => {
    const panel = button.closest('dialog')!;
    button.click();
    button.click();
    const rows = [...panel.querySelectorAll('nav a')];
    const delays = rows.map(
      (row) =>
        row
          .getAnimations()
          .find((animation) => !(animation instanceof CSSAnimation))
          ?.effect?.getTiming().delay,
    );
    const [wash] = panel.getAnimations();
    const effect = wash?.effect;
    return {
      open: panel.open,
      closing: panel.hasAttribute('data-closing'),
      washDuration: effect?.getTiming().duration,
      fadeStart: effect instanceof KeyframeEffect ? effect.getKeyframes()[1]?.computedOffset : null,
      delayFirst: delays[0],
      delayLast: delays.at(-1),
      washCount: panel.getAnimations().length,
    };
  });
  expect(result.open).toBe(true);
  expect(result.closing).toBe(true);
  expect(result.washCount).toBe(1);
  expect(result.washDuration).toBe(300);
  expect(result.fadeStart).toBeLessThan(0.5);
  expect(result.delayLast).toBe(0);
  expect(result.delayFirst).toBeGreaterThan(0);
  await expect(dialog).not.toBeVisible();
  await expect(menu).toBeFocused();

  await menu.click();
  await page.setViewportSize({ width: 800, height: 720 });
  await expect(dialog).not.toHaveAttribute('open', '');
});

test('finishes the menu exit on route selection and transfers focus', async ({ page }) => {
  await page.setViewportSize({ width: 414, height: 800 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/projects');
  const menu = page.getByRole('button', { name: 'Menu' });
  const dialog = page.locator('#mobile-menu');
  await menu.click();
  const about = dialog.getByRole('link', { name: 'About' });
  await expect(about).toBeVisible();

  const active = await about.evaluate((link: HTMLAnchorElement) => {
    link.click();
    const panel = link.closest('dialog')!;
    return panel.open && panel.hasAttribute('data-closing');
  });
  expect(active).toBe(true);
  await expect(page).toHaveURL(/\/about\/?$/);
  await expect(dialog).not.toBeVisible();
  await expect(page.getByRole('main')).toBeFocused();

  await menu.click();
  await dialog.getByRole('link', { name: 'About' }).click();
  await expect(page).toHaveURL(/\/about\/?$/);
  await expect(dialog).not.toBeVisible();
  await expect(menu).toBeFocused();
});

test('reduced motion dismisses the menu synchronously', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/projects');
  const menu = page.getByRole('button', { name: 'Menu' });
  await menu.click();
  const close = page.getByRole('dialog', { name: 'Navigation' }).getByRole('button', { name: 'Close' });
  const active = await close.evaluate((button: HTMLButtonElement) => {
    button.click();
    return button.closest('dialog')!.open;
  });
  expect(active).toBe(false);
  await expect(menu).toBeFocused();
});
