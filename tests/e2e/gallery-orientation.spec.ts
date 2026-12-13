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

test('uses a dedicated crop for each viewport and the full source only in the viewer', async ({
  page,
}) => {
  await page.goto('/gallery');
  const mobile = await page.evaluate(() => matchMedia('(max-width: 700px)').matches);
  for (const slug of ['kenya-giraffe', 'bali-split-gate']) {
    const tile = await revealPhotoTile(page, slug);
    const thumbnail = tile.locator('img');
    await thumbnail.scrollIntoViewIfNeeded();
    await expect
      .poll(() => thumbnail.evaluate((image: HTMLImageElement) => decodeURIComponent(image.currentSrc)))
      .toContain(`/media/photos/${mobile ? 'thumb' : 'thumb-landscape'}/${slug}.webp`);

    await tile.click();
    const viewer = page.getByRole('dialog');
    await expect
      .poll(() =>
        viewer
          .getByRole('img')
          .evaluate((image: HTMLImageElement) => decodeURIComponent(image.currentSrc)),
      )
      .toContain(`/media/photos/full/${slug}.webp`);
    await viewer.getByRole('button', { name: 'Close', exact: true }).click();
    await expect(tile).toBeFocused();
  }
});
