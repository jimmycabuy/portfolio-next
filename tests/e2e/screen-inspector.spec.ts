import { expect, test } from '@playwright/test';

test('inspects public seller guide contributions with keyboard and image hotspots', async ({
  isMobile,
  page,
}) => {
  await page.goto('/projects/decathlon-c2c');
  const inspector = page.getByRole('group', { name: 'Inspect this screen' });
  const account = inspector.getByRole('radio', { name: 'Seller profile' });
  const listing = inspector.getByRole('radio', { name: 'Standalone listing' });
  const verification = inspector.getByRole('radio', { name: 'Identity reminder' });
  await expect(account).toBeChecked();
  await account.focus();
  await page.keyboard.press('ArrowRight');
  await expect(listing).toBeFocused();
  await expect(listing).toBeChecked();
  await expect(
    inspector.getByText('I worked on the standalone listing form.', { exact: false }),
  ).toBeVisible();

  const figure = inspector.locator('figure').filter({
    hasText: isMobile ? 'Seller guide · mobile' : 'Seller guide · desktop',
  });
  const marker = figure.locator('label[for="seller-guide-verification"]');
  await marker.scrollIntoViewIfNeeded();
  const box = await marker.boundingBox();
  expect(box?.width).toBeGreaterThanOrEqual(44);
  expect(box?.height).toBeGreaterThanOrEqual(44);
  if (isMobile) await marker.tap();
  else await marker.click();
  await expect(verification).toBeChecked();
  await expect(inspector.getByText('which is not pictured here.', { exact: false })).toBeVisible();
  await expect(
    inspector.getByText('I worked on the standalone listing form.', { exact: false }),
  ).toBeHidden();
});

test('keeps the annotation interaction usable without JavaScript', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  try {
    await page.goto('/projects/decathlon-c2c');
    const inspector = page.getByRole('group', { name: 'Inspect this screen' });
    await inspector.locator('label:has(input[value="listing"])').click();
    await expect(inspector.getByRole('radio', { name: 'Standalone listing' })).toBeChecked();
    await expect(
      inspector.getByText('I worked on the standalone listing form.', { exact: false }),
    ).toBeVisible();
  } finally {
    await page.close();
  }
});
