import { expect, test } from '@playwright/test';

test('gallery taps hide button outlines without losing focus or keyboard controls', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'Touch interaction only.');
  await page.goto('/gallery');
  const grid = page.getByTestId('photo-grid');
  const first = grid.getByRole('button').first();
  const dialog = page.getByRole('dialog');
  const close = dialog.getByRole('button', { name: 'Close', exact: true });

  await first.tap();
  await expect(close).toBeFocused();
  await expect(close).toHaveCSS('outline-style', 'none');

  const next = dialog.getByRole('button', { name: 'Next', exact: true });
  const previous = dialog.getByRole('button', { name: 'Previous', exact: true });
  await next.tap();
  await expect(dialog.getByRole('status')).toContainText('2 /');
  await expect(next).toHaveCSS('outline-style', 'none');
  await previous.tap();
  await expect(dialog.getByRole('status')).toContainText('1 /');
  await expect(previous).toHaveCSS('outline-style', 'none');

  await close.tap();
  await expect(first).toBeFocused();
  await expect(first).toHaveCSS('outline-style', 'none');

  await page.keyboard.press('Enter');
  await expect(close).toBeFocused();
  await expect(close).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Escape');
  await expect(first).toBeFocused();
  await expect(first).toHaveCSS('outline-style', 'solid');

  await page.getByRole('button', { name: /Show more photos/ }).tap();
  const added = grid.getByRole('button').nth(20);
  await expect(added).toBeFocused();
  await expect(added).toHaveCSS('outline-style', 'none');
});

test('the contact button keeps the same touch and keyboard focus behavior', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'Touch interaction only.');
  await page.goto('/contact');
  const button = page.getByRole('button', { name: 'Copy email address' });

  await button.tap();
  await expect(button).toBeEnabled();
  await expect(button).toHaveCSS('outline-style', 'none');
  await expect(page.getByRole('status')).toContainText(/copied|isn’t available/);
  await button.focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await expect(button).toBeFocused();
  await expect(button).toHaveCSS('outline-style', 'solid');
});
