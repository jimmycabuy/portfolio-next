import { expect, test } from '@playwright/test';

test('uses compositor-friendly entrances on compact, standard and large phones', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'Touch viewport profiles only');
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [430, 932],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    const portrait = page.getByRole('img', { name: /studio portrait of Jimmy/ }).locator('..');
    await expect(portrait).toHaveCSS('animation-name', /portrait-fade-arrive/);
    await expect(portrait).toHaveCSS('clip-path', 'none');
    const title = page.getByRole('heading', { name: 'Jimmy Cabuy', exact: true });
    const dimensions = await title.evaluate((node: HTMLElement) => [
      node.offsetWidth,
      node.offsetHeight,
    ]);

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(portrait).toHaveCSS('animation-name', 'none');
    expect(await title.evaluate((node: HTMLElement) => [node.offsetWidth, node.offsetHeight])).toEqual(
      dimensions,
    );

    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/about');
    const heading = page.getByRole('heading', { level: 1 });
    await expect(heading).toHaveCSS('animation-name', /title-fade-arrive/);
    await expect(heading).toHaveCSS('clip-path', 'none');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width + 1,
    );
  }
});

test('retains the masked portrait and route entrance on desktop', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Desktop pointer profile only');
  await page.goto('/');
  const portrait = page.getByRole('img', { name: /studio portrait of Jimmy/ }).locator('..');
  await expect(portrait).toHaveCSS('animation-name', /portrait-mask-arrive/);
  await page.goto('/about');
  await expect(page.getByRole('heading', { level: 1 })).toHaveCSS('animation-name', /title-mask-arrive/);
});
