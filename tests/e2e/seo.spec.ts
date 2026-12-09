import { expect, test } from '@playwright/test';

test('uses the same canonical and Open Graph URLs as the sitemap', async ({ page, request }) => {
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.ok()).toBe(true);
  const allUrls = Array.from(
    (await sitemap.text()).matchAll(/<loc>(.*?)<\/loc>/g),
    (match) => match[1] ?? '',
  );

  for (const path of ['/', '/projects', '/projects/decathlon-c2c', '/about', '/gallery']) {
    await page.goto(path);
    const canonical = allUrls.find((url) => url && new URL(url).pathname === path);
    if (!canonical) throw new Error(`Missing sitemap entry for ${path}`);
    expect(new URL(canonical).protocol).toMatch(/^https?:$/);
    expect(new URL(canonical).host).not.toBe('127.0.0.1:3100');
    const link = page.locator('head link[rel="canonical"]');
    const graph = page.locator('head meta[property="og:url"]');
    await expect(link).toHaveCount(1);
    await expect(graph).toHaveCount(1);
    expect(await link.evaluate((node: HTMLLinkElement) => node.href)).toBe(canonical);
    expect(await graph.evaluate((node: HTMLMetaElement) => new URL(node.content).href)).toBe(canonical);
  }
});
