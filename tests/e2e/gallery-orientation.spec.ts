import { expect, test } from '@playwright/test';

test('loads device-specific upright thumbnails and keeps the original scene upright in the viewer', async ({
  page,
}) => {
  await page.goto('/gallery');
  const agafay = page.getByTestId('photo-grid').getByRole('button').first();
  const thumb = agafay.locator('img');
  const mobile = await page.evaluate(() => matchMedia('(max-width: 700px)').matches);
  await expect
    .poll(() => thumb.evaluate((image: HTMLImageElement) => decodeURIComponent(image.currentSrc)))
    .toContain(mobile ? '/media/photos/thumb/agafay.webp' : '/media/photos/thumb-landscape/agafay.webp');

  // Agafay was rotated in the original landscape folder; this must remain upright even on desktop.
  await agafay.click();
  const dialog = page.getByRole('dialog');
  const active = dialog.getByRole('img');
  await expect
    .poll(() => active.evaluate((image: HTMLImageElement) => decodeURIComponent(image.currentSrc)))
    .toContain('/media/photos/full/agafay.webp');
  await expect
    .poll(() => active.evaluate((image: HTMLImageElement) => image.naturalWidth < image.naturalHeight))
    .toBe(true);

  // Archi Palm has the opposite original orientation; do not turn it sideways on mobile.
  await dialog.getByRole('button', { name: 'Next', exact: true }).click();
  await dialog.getByRole('button', { name: 'Next', exact: true }).click();
  await expect
    .poll(() => active.evaluate((image: HTMLImageElement) => decodeURIComponent(image.currentSrc)))
    .toContain('/media/photos/full/archi-palm.webp');
  await expect
    .poll(() => active.evaluate((image: HTMLImageElement) => image.naturalWidth > image.naturalHeight))
    .toBe(true);
});
