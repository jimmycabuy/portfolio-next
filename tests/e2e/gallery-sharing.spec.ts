import { expect, test } from '@playwright/test';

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
  await page.getByRole('button', { name: /Agafay Desert\s*Morocco\s*17/ }).click();
  const viewer = page.getByRole('dialog');
  await viewer.getByRole('button', { name: 'Next', exact: true }).click();
  await viewer.getByRole('button', { name: 'Copy photo link' }).click();
  await expect(viewer.getByText('Link copied.', { exact: true })).toBeVisible();

  const copied = await page.locator('html').getAttribute('data-clipboard');
  expect(copied).toBe(new URL('/gallery#photo=antelope', page.url()).href);
  const shared = await context.newPage();
  await shared.goto(copied!);
  await expect(shared.getByRole('dialog', { name: 'Antelope Canyon, Arizona' })).toBeVisible();
  await shared.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(
    shared.getByRole('button', { name: /Antelope Canyon, Arizona\s*USA\s*18/ }),
  ).toBeFocused();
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
  await expect(viewer.getByRole('textbox', { name: 'Photo link' })).toHaveValue(page.url());

  await viewer.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(page.getByRole('button', { name: /show more photos/i })).toBeFocused();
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
  await expect(page).toHaveURL(/#photo=antelope$/);
  await page.goBack();
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await page.goForward();
  await expect(page.getByRole('dialog', { name: 'Antelope Canyon, Arizona' })).toBeVisible();
});

test('features Kenya and Bali and opens a new photograph by its shared link', async ({ page }) => {
  await page.goto('/gallery');
  const grid = page.getByTestId('photo-grid');
  await expect(grid.getByRole('button').first()).toHaveAccessibleName('The red road Kenya 01');
  await expect(grid.getByRole('button').nth(8)).toHaveAccessibleName(
    'Boards in the sun Bali, Indonesia 09',
  );

  await page.goto('/gallery#photo=bali-outrigger');
  const viewer = page.getByRole('dialog', { name: 'An outrigger in turquoise water' });
  await expect(viewer).toBeVisible();
  await expect(viewer.getByRole('img')).toHaveAttribute('data-ready', 'true');
  await expect(viewer.getByRole('img')).toHaveAttribute('alt', /Bali, Indonesia/);
});
