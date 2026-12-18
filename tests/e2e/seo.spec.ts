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

test('shares the same project cover and description on Open Graph and Twitter', async ({ request }) => {
  const cases = [
    ['decathlon-c2c', 'decathlon-c2c'],
    ['decathlon-expert-brands', 'expert-brands'],
    ['evidensy', '6-evidensy'],
    ['uwork', '1-uwork'],
    ['jimpad', '5-jimpad'],
    ['thedailyjim', 'tdj-studio-devices'],
  ] as const;

  for (const [slug, cover] of cases) {
    const response = await request.get(`/projects/${slug}`);
    expect(response.ok()).toBe(true);
    const html = await response.text();
    const meta = (attribute: 'name' | 'property', key: string) =>
      html.match(new RegExp(`<meta ${attribute}="${key}" content="([^"]*)"\\s*/?>`))?.[1];

    const image = meta('property', 'og:image');
    expect(image).toContain(`/media/covers/${cover}.webp`);
    expect(meta('name', 'twitter:image')).toBe(image);
    const alt = meta('property', 'og:image:alt');
    expect(alt).toBeTruthy();
    expect(meta('name', 'twitter:image:alt')).toBe(alt);
    expect(meta('name', 'twitter:description')).toBe(meta('property', 'og:description'));
    expect(Number(meta('property', 'og:image:width'))).toBeGreaterThan(0);
    expect(Number(meta('property', 'og:image:height'))).toBeGreaterThan(0);
  }
});
