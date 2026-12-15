import { expect, test } from '@playwright/test';
import { visiblePhoto } from './galleryFixtures';

test('copies the current photo URL and opens that exact photo in a fresh tab', async ({
  page,
  context,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (value: string) => {
          document.documentElement.dataset.clipboard = value;
        },
      },
    });
  });
  await page.goto('/gallery?source=example');
  const first = await visiblePhoto(page, 0);
  const second = await visiblePhoto(page, 1);
  await first.button.click();
  const viewer = page.getByRole('dialog');
  await expect(page).toHaveURL(`/gallery?source=example#photo=${first.slug}`);
  await viewer.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page).toHaveURL(`/gallery?source=example#photo=${second.slug}`);
  await viewer.getByRole('button', { name: 'Copy photo link' }).click();
  await expect(viewer.getByText('Link copied.', { exact: true })).toBeVisible();

  const copied = await page.locator('html').getAttribute('data-clipboard');
  expect(copied).toBe(new URL(`/gallery/photo/${second.slug}`, page.url()).href);
  await page.goBack();
  await expect(page).toHaveURL('/gallery?source=example');
  await expect(viewer).not.toBeVisible();
  await expect(first.button).toBeFocused();
  await page.goForward();
  await expect(viewer).toHaveAccessibleName(second.title);
  await viewer.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(page).toHaveURL('/gallery?source=example');
  await expect(viewer).not.toBeVisible();

  const shared = await context.newPage();
  await shared.goto(copied!);
  await expect(shared.getByRole('heading', { level: 1, name: second.title, exact: true })).toBeVisible();
  await expect(shared.getByRole('main').getByRole('img')).toBeVisible();
  await shared.getByRole('link', { name: 'View in gallery', exact: true }).click();
  await expect(shared.getByRole('dialog', { name: second.title, exact: true })).toBeVisible();
  await shared.getByRole('button', { name: 'Close', exact: true }).click();
  const sharedTile = shared.locator(`[data-photo-name="${second.slug}"]`);
  if (await sharedTile.count()) await expect(sharedTile).toBeFocused();
  else await expect(shared.getByRole('button', { name: /show more photos/i })).toBeFocused();
  await expect(shared).toHaveURL(/\/gallery\/?$/);
});

test('opens photos beyond the initial grid and offers a manual clipboard fallback', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async () => Promise.reject(new Error('Clipboard unavailable')) },
    });
  });
  await page.goto('/gallery#photo=zabriski');
  const viewer = page.getByRole('dialog', { name: 'Death Valley, California' });
  await expect(viewer).toBeVisible();
  await expect(page.getByTestId('photo-grid').locator('li')).toHaveCount(20);
  await viewer.getByRole('button', { name: 'Copy photo link' }).click();
  await expect(viewer.getByText('Select the link to copy it.', { exact: true })).toBeVisible();
  await expect(viewer.getByRole('textbox', { name: 'Photo link' })).toHaveValue(
    new URL('/gallery/photo/zabriski', page.url()).href,
  );

  await viewer.getByRole('button', { name: 'Close', exact: true }).click();
  const linkedTile = page.locator('[data-photo-name="zabriski"]');
  if (await linkedTile.count()) await expect(linkedTile).toBeFocused();
  else await expect(page.getByRole('button', { name: /show more photos/i })).toBeFocused();
});

test('honors hash navigation, browser Back and Forward, and invalid photo links', async ({ page }) => {
  await page.goto('/gallery#photo=%E0%A4%A');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await page.goto('/gallery');
  await page.evaluate(() => {
    window.location.hash = '#photo=agafay';
  });
  await expect(page.getByRole('dialog', { name: 'Agafay Desert' })).toBeVisible();
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page).toHaveURL(/#photo=[a-z0-9-]+$/);
  expect(new URL(page.url()).hash).not.toBe('#photo=agafay');
  const nextTitle = await page.getByRole('dialog').getByRole('heading', { level: 2 }).innerText();
  await page.goBack();
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await page.goForward();
  await expect(page.getByRole('dialog', { name: nextTitle, exact: true })).toBeVisible();
});

test('keeps its curated order on reload and preserves direct photo links', async ({ page }) => {
  await page.goto('/gallery');
  const grid = page.getByTestId('photo-grid');
  const photoSlugs = () =>
    grid
      .locator('[data-photo-name]')
      .evaluateAll((buttons) => buttons.map((button) => button.getAttribute('data-photo-name')));
  const firstBatch = await photoSlugs();
  await page.reload();
  const nextBatch = await photoSlugs();
  expect(nextBatch).toEqual(firstBatch);
  expect(nextBatch.some((slug) => slug?.startsWith('kenya-'))).toBe(true);
  expect(nextBatch.some((slug) => slug?.startsWith('bali-'))).toBe(true);
  expect(new Set(nextBatch).size).toBe(20);
  await expect(page.getByText(/110 photographs/)).toBeVisible();

  for (const [slug, title, caption] of [
    ['kenya-red-dirt-road', 'The red road', 'Kenya'],
    ['bali-outrigger', 'An outrigger in turquoise water', 'Bali, Indonesia'],
  ] as const) {
    await page.goto(`/gallery#photo=${slug}`);
    const viewer = page.getByRole('dialog', { name: title, exact: true });
    await expect(viewer).toBeVisible();
    await expect(viewer.getByRole('img')).toHaveAttribute('data-ready', 'true');
    await expect(viewer.getByRole('img')).toHaveAttribute('alt', new RegExp(caption));
  }
});

test('keeps the HTML photo order while hydrating even when scripts load late', async ({ page }) => {
  let releaseScripts: () => void = () => undefined;
  const scriptsReady = new Promise<void>((resolve) => {
    releaseScripts = resolve;
  });
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route(/\/_next\/static\/.*\.js(?:\?|$)/, async (route) => {
    await scriptsReady;
    await route.continue();
  });

  try {
    await page.goto('/gallery', { waitUntil: 'commit' });
    const grid = page.getByTestId('photo-grid');
    await expect(grid.getByRole('button')).toHaveCount(20);
    const readOrder = () =>
      grid
        .locator('[data-photo-name]')
        .evaluateAll((buttons) => buttons.map((button) => button.getAttribute('data-photo-name')));
    const serverOrder = await readOrder();
    releaseScripts();
    await page.waitForLoadState('load');

    const first = await visiblePhoto(page, 0);
    await first.button.click();
    await expect(page.getByRole('dialog', { name: first.title, exact: true })).toBeVisible();
    expect(await readOrder()).toEqual(serverOrder);
    expect(errors).toEqual([]);
  } finally {
    releaseScripts();
  }
});
