import { expect, test } from '@playwright/test';

test('continues from selected work into independent projects without returning to the index', async ({
  isMobile,
  page,
}) => {
  await page.goto('/projects/evidensy');
  const pager = page.getByRole('navigation', { name: 'Case study navigation' });
  await expect(pager.getByRole('link', { name: 'Back to Work', exact: true })).toHaveAttribute(
    'href',
    '/projects#selected',
  );

  const next = pager.getByRole('link', { name: /^Next project: Uwork/ });
  await next.scrollIntoViewIfNeeded();
  await expect(next).toBeInViewport();
  if (isMobile) await next.tap();
  else {
    await next.focus();
    await expect(next).toHaveCSS('outline-style', 'solid');
    await page.keyboard.press('Enter');
  }
  await expect(page).toHaveURL(/\/projects\/uwork\/?$/);
  await expect(page.getByRole('heading', { name: 'Uwork', level: 1, exact: true })).toBeInViewport();
  await expect(pager.getByRole('link', { name: /^Next project: Jim’s Pad/ })).toHaveAttribute(
    'href',
    '/projects/jimpad',
  );

  await page.goBack();
  await expect(page).toHaveURL(/\/projects\/evidensy\/?$/);
  await expect(next).toBeInViewport();
});

test('ends the sequence with a link back to the right section, with no loop', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/projects/jimpad');
  const pager = page.getByRole('navigation', { name: 'Case study navigation' });
  const next = pager.getByRole('link', { name: /^Next project: thedailyjim/ });
  await expect(next.locator('svg')).toHaveCSS('transform', 'none');
  await next.click();
  await expect(page.getByRole('heading', { name: 'thedailyjim', level: 1 })).toBeVisible();
  await expect(pager.getByRole('link')).toHaveCount(1);
  await expect(pager.getByText('Up next', { exact: true })).toHaveCount(0);
  await pager.getByRole('link', { name: 'Back to Work', exact: true }).click();
  await expect(page).toHaveURL(/\/projects\/?#independent$/);
  await expect(
    page.getByRole('navigation', { name: 'Work sections' }).getByRole('link', { name: 'Independent' }),
  ).toHaveAttribute('aria-current', 'location');
});
