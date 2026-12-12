import { expect, test } from '@playwright/test';

const cases = [['decathlon-expert-brands', ['KIPRUN', 'SIMOND', 'VAN RYSEL', 'SOLOGNAC']]] as const;

test('shows paired public captures in each Decathlon case without overflowing', async ({ page }) => {
  for (const [slug, titles] of cases) {
    await page.goto(`/projects/${slug}`);
    for (const title of titles) {
      const section = page.getByRole('region', { name: title, exact: true });
      const figures = section.locator('figure');
      await expect(figures).toHaveCount(2);
      for (const figure of await figures.all()) {
        const picture = figure.getByRole('img');
        await picture.scrollIntoViewIfNeeded();
        await expect(picture).toHaveAttribute('loading', 'lazy');
        await expect
          .poll(() => picture.evaluate((img: HTMLImageElement) => img.naturalWidth))
          .toBeGreaterThan(0);
        await expect(figure.locator('figcaption')).toBeVisible();
      }
    }
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(overflow).toBe(false);
  }
});

test('C2C describes the actual seller workflows without unrelated screenshots', async ({ page }) => {
  await page.goto('/projects/decathlon-c2c');
  const index = page.getByRole('navigation', { name: 'On this page' });
  await expect(index.getByRole('link')).toHaveText([
    'Overview',
    'Seller dashboard',
    'Add a product',
    'Locker',
  ]);
  for (const [title, detail] of [
    ['Seller dashboard', 'incomplete identity verification'],
    ['Add a product', 'standalone product form'],
    ['Locker', 'past Decathlon purchases'],
  ] as const) {
    const section = page.getByRole('region', { name: title, exact: true });
    await expect(section).toContainText(detail);
    await expect(section.locator('figure')).toHaveCount(0);
  }
  await expect(page.getByRole('group', { name: 'Inspect this screen' })).toHaveCount(0);
});
