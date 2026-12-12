import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const cases = [['decathlon-expert-brands', ['KIPRUN', 'SIMOND', 'VAN RYSEL', 'SOLOGNAC']]] as const;

test('shows en-GB interior captures and source links without overflowing', async ({ page }) => {
  for (const [slug, titles] of cases) {
    await page.goto(`/projects/${slug}`);
    for (const title of titles) {
      const section = page.getByRole('region', { name: title, exact: true });
      const figures = section.locator('figure');
      await expect(figures).toHaveCount(2);
      const sources = section.getByRole('link');
      expect(await sources.count()).toBeGreaterThan(0);
      for (const link of await sources.all()) {
        await expect(link).toHaveAttribute('href', /^https:\/\/www\.[^/]+\.com\/en-GB\//);
        await expect(link).toHaveAttribute('target', '_blank');
      }
      await expect(figures.filter({ hasText: /homepage/i })).toHaveCount(0);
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
  for (const [title, detail, captures] of [
    [
      'Seller dashboard',
      'incomplete identity verification',
      [/seller dashboard.*blue seller navigation/i],
    ],
    [
      'Add a product',
      'category, price and condition, and parcel size',
      [/empty Decathlon listing form/i],
    ],
    ['Locker', 'past Decathlon purchases', [/Locker with real product photos/i, /Quick Resale modal/i]],
  ] as const) {
    const section = page.getByRole('region', { name: title, exact: true });
    await expect(section).toContainText(detail);
    for (const name of captures) {
      const capture = section.getByRole('img', { name });
      await capture.scrollIntoViewIfNeeded();
      await expect
        .poll(() => capture.evaluate((image: HTMLImageElement) => image.naturalWidth))
        .toBeGreaterThan(0);
    }
  }
  await expect(page.getByRole('group', { name: /^Inspect this screen:/ })).toHaveCount(4);
});

test('inspects the product form and Locker independently with keyboard and touch targets', async ({
  isMobile,
  page,
}) => {
  await page.goto('/projects/decathlon-c2c#chapter-seller-journey');
  const form = page.getByRole('region', { name: 'Add a product' });
  const steps = form.getByRole('radio', { name: 'Four focused steps' });
  const photos = form.getByRole('radio', { name: 'Photos first' });
  await expect(steps).toBeChecked();
  await steps.focus();
  await page.keyboard.press('ArrowRight');
  await expect(photos).toBeFocused();
  await expect(photos).toBeChecked();
  await expect(form.getByText('Sellers can add up to seven photos.', { exact: false })).toBeVisible();

  const tipsMarker = form.locator('label[data-note="3"]');
  if (isMobile) await tipsMarker.tap();
  else await tipsMarker.click();
  const tips = form.getByRole('radio', { name: 'Seller tips' });
  await expect(tips).toBeChecked();
  await expect(form.getByText('Short tips sit next to the form', { exact: false })).toBeVisible();

  const locker = page.getByRole('group', { name: 'Inspect this screen: Quick Resale', exact: true });
  const marker = locker.locator('label[data-note="1"]');
  await marker.scrollIntoViewIfNeeded();
  const box = await marker.boundingBox();
  expect(box?.width).toBeGreaterThanOrEqual(44);
  expect(box?.height).toBeGreaterThanOrEqual(44);
  if (isMobile) await marker.tap();
  else await marker.click();
  await expect(locker.getByRole('radio', { name: 'Review price and condition' })).toBeChecked();
  await expect(
    locker.getByText('A suggested price range gives sellers a starting point.', { exact: false }),
  ).toBeVisible();
  await expect(tips).toBeChecked();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    (page.viewportSize()?.width ?? 0) + 1,
  );
});

test('seller annotations work without JavaScript', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  try {
    await page.goto('/projects/decathlon-c2c#chapter-locker');
    const locker = page.getByRole('group', { name: 'Inspect this screen: Quick Resale', exact: true });
    await locker.locator('label[data-note="1"]').click();
    await expect(locker.getByRole('radio', { name: 'Review price and condition' })).toBeChecked();
  } finally {
    await page.close();
  }
});

test('seller annotations pass scoped axe accessibility checks', async ({ page }) => {
  await page.goto('/projects/decathlon-c2c');
  const results = await new AxeBuilder({ page })
    .include('#chapter-seller-dashboard fieldset')
    .include('#chapter-seller-journey fieldset')
    .include('#chapter-locker fieldset')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(results.violations).toEqual([]);
});

test('every Dashboard and Locker hotspot opens its own note even on a narrow phone', async ({
  isMobile,
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/projects/decathlon-c2c#chapter-seller-dashboard');
  const dashboard = page.getByRole('group', {
    name: 'Inspect this screen: Seller dashboard',
    exact: true,
  });
  const locker = page.getByRole('group', { name: 'Inspect this screen: Locker products', exact: true });
  const quick = page.getByRole('group', { name: 'Inspect this screen: Quick Resale', exact: true });
  for (const [group, labels] of [
    [dashboard, ['Two ways to start selling', 'Seller navigation', 'Sign out']],
    [
      locker,
      [
        'Size from the original order',
        'Suggested price range',
        'Open the Quick Resale form',
        'I no longer own this item',
      ],
    ],
  ] as const) {
    for (const [i, name] of labels.entries()) {
      const pin = group.locator(`label[data-note="${i}"]`);
      await pin.scrollIntoViewIfNeeded();
      if (isMobile) await pin.tap();
      else await pin.click();
      await expect(group.getByRole('radio', { name, exact: true })).toBeChecked();
    }
  }
  await expect(dashboard.getByRole('radio', { name: 'Sign out' })).toBeChecked();
  await expect(quick.getByRole('radio', { name: 'Reuse catalogue details' })).toBeChecked();
});
