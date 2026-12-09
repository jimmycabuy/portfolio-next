import { expect, test } from '@playwright/test';

test('masks incoming Work previews without replacing the floating frame', async ({ page, isMobile }) => {
  test.skip(isMobile, 'The floating preview is for a fine pointer.');
  await page.goto('/projects#independent');
  await page.getByRole('link', { name: /thedailyjim/ }).hover();
  const preview = page.getByTestId('pointer-preview');
  await expect(preview.getByText('thedailyjim', { exact: true })).toBeVisible();
  const frame = await preview.elementHandle();
  await page.getByRole('link', { name: /uwork/i }).hover();
  await expect(preview.getByText('Uwork', { exact: true })).toBeVisible();
  await expect(preview.getByText('thedailyjim', { exact: true })).toHaveCount(0);
  expect(await preview.evaluate((element, original) => element === original, frame)).toBe(true);
});

test('opens the project on the first tap without creating a cursor preview', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'This exercises a touch viewport.');
  await page.goto('/projects#independent');
  await page.getByRole('link', { name: /uwork/i }).tap();
  await expect(page.getByRole('heading', { name: 'Uwork', exact: true })).toBeVisible();
  await expect(page.getByTestId('pointer-preview')).toHaveCount(0);
});

test('shows reading progress through a case study', async ({ page }) => {
  await page.goto('/projects/evidensy');
  const progress = page.getByTestId('case-progress');
  await expect(progress).toHaveAttribute('aria-hidden', 'true');
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect
    .poll(() =>
      progress.evaluate((element) => new DOMMatrixReadOnly(getComputedStyle(element).transform).a),
    )
    .toBeGreaterThan(0.9);
});
