import { expect, test } from '@playwright/test';

test('serves the browser and iPhone home screen icons from the home and gallery pages', async ({
  page,
}) => {
  for (const path of ['/', '/gallery']) {
    await page.goto(path);
    const favicon = page.locator('head link[rel="icon"][type="image/svg+xml"]');
    await expect(favicon).toHaveCount(1);
    const faviconUrl = await favicon.evaluate((link: HTMLLinkElement) => link.href);
    const faviconResponse = await page.request.get(faviconUrl);
    expect(faviconResponse.ok()).toBe(true);
    expect(faviconResponse.headers()['content-type']).toContain('image/svg+xml');

    const icon = page.locator('head link[rel="apple-touch-icon"]');
    await expect(icon).toHaveCount(1);
    await expect(icon).toHaveAttribute('sizes', '180x180');
    await expect(icon).toHaveAttribute('type', 'image/png');

    const url = await icon.evaluate((link: HTMLLinkElement) => link.href);
    const response = await page.request.get(url);
    expect(response.ok()).toBe(true);
    expect(response.headers()['content-type']).toContain('image/png');
    const png = await response.body();
    expect(png.toString('hex', 0, 8)).toBe('89504e470d0a1a0a');
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([180, 180]);
  }
});
