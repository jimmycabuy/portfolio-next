import { expect, test } from '@playwright/test';
import { revealPhotoTile } from './galleryFixtures';

test('loads device-specific upright thumbnails and keeps the original scene upright in the viewer', async ({
  page,
}) => {
  await page.goto('/gallery');
  const agafay = await revealPhotoTile(page, 'agafay');
  const thumb = agafay.locator('img');
  const mobile = await page.evaluate(() => matchMedia('(max-width: 700px)').matches);
  await expect
    .poll(() => thumb.evaluate((image: HTMLImageElement) => decodeURIComponent(image.currentSrc)))
    .toContain(mobile ? '/media/photos/thumb/agafay.webp' : '/media/photos/thumb-landscape/agafay.webp');

  await agafay.click();
  const dialog = page.getByRole('dialog');
  const active = dialog.getByRole('img');
  await expect
    .poll(() => active.evaluate((image: HTMLImageElement) => decodeURIComponent(image.currentSrc)))
    .toContain('/media/photos/full/agafay.webp');
  await expect
    .poll(() => active.evaluate((image: HTMLImageElement) => image.naturalWidth < image.naturalHeight))
    .toBe(true);

  await page.goto('/gallery#photo=archi-palm');
  await expect
    .poll(() => active.evaluate((image: HTMLImageElement) => decodeURIComponent(image.currentSrc)))
    .toContain('/media/photos/full/archi-palm.webp');
  await expect
    .poll(() => active.evaluate((image: HTMLImageElement) => image.naturalWidth > image.naturalHeight))
    .toBe(true);
});
