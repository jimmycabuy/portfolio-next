import { expect, test } from '@playwright/test';

test.use({ javaScriptEnabled: false });

test('serves distinct photo previews and the photograph without JavaScript', async ({ page }) => {
  const previews = new Set<string>();
  for (const [slug, title] of [
    ['kenya-red-dirt-road', 'The red road'],
    ['bali-outrigger', 'An outrigger in turquoise water'],
    ['escape', 'Santa Cruz, California'],
  ]) {
    const response = await page.goto(`/gallery/photo/${slug}`);
    expect(response?.ok()).toBe(true);
    const html = await response!.text();
    expect(html).toContain('property="og:image"');
    expect(html).not.toContain('content="https://jimmycabuy.vercel.app/social.png"');
    await expect(page.getByRole('heading', { level: 1, name: title, exact: true })).toBeVisible();
    await expect(page.getByRole('main').getByRole('img')).toBeVisible();
    const image = await page.locator('meta[property="og:image"]').getAttribute('content');
    expect(image).toContain('/media/photos/');
    expect(await page.locator('meta[name="twitter:image"]').getAttribute('content')).toBe(image);
    previews.add(image!);
    const media = await page.request.get(new URL(image!).pathname);
    expect(media.ok()).toBe(true);
    expect(media.headers()['content-type']).toMatch(/^image\//);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await expect(page.getByRole('link', { name: 'View in gallery', exact: true })).toHaveAttribute(
      'href',
      `/gallery#photo=${slug}`,
    );
  }
  expect(previews.size).toBe(3);
  const missing = await page.goto('/gallery/photo/does-not-exist');
  expect(missing?.status()).toBe(404);
});

for (const [slug, height] of [
  ['archi-palm', 260],
  ['archi', 585],
] as const) {
  test(`gives ${slug} the full phone width without cropping`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/gallery/photo/${slug}`);
    const photo = page.getByRole('main').getByRole('img');
    await expect(photo).toBeVisible();
    expect(
      await photo.evaluate((image: HTMLImageElement) => image.decode().then(() => image.naturalWidth)),
    ).toBeGreaterThan(0);
    const bounds = await photo.boundingBox();
    expect(bounds?.x).toBeCloseTo(0);
    expect(bounds?.width).toBeCloseTo(390);
    expect(bounds?.height).toBeCloseTo(height, 0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    await expect(page.getByRole('link', { name: 'View in gallery' })).toBeVisible();
  });
}
