import { expect, test } from '@playwright/test';

test('choreographs the hero and route headings without moving their layout', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const title = page.getByRole('heading', { name: 'Jimmy Cabuy', exact: true });
  const lines = title.locator(':scope > span > span');
  await expect(lines).toHaveCount(2);
  const timings = await lines.evaluateAll((elements) =>
    elements.map((line) => ({
      name: getComputedStyle(line).animationName,
      delay: getComputedStyle(line).animationDelay,
    })),
  );
  expect(timings[0]?.name).not.toBe('none');
  expect(timings[0]?.name).toBe(timings[1]?.name);
  expect(Number.parseFloat(timings[1]?.delay ?? '')).toBeGreaterThan(
    Number.parseFloat(timings[0]?.delay ?? ''),
  );

  const before = await title.boundingBox();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const line of await lines.all()) await expect(line).toHaveCSS('animation-name', 'none');
  expect(await title.boundingBox()).toEqual(before);

  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.getByRole('link', { name: 'Explore work', exact: true }).click();
  const workTitle = page.getByRole('heading', { name: 'Work', level: 1, exact: true });
  await expect(workTitle).toBeVisible();
  await expect(workTitle).not.toHaveCSS('animation-name', 'none');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(workTitle).toHaveCSS('animation-name', 'none');
});

test('staggers mobile menu labels and restores focus after the exit', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Mobile navigation only');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/projects');
  const menu = page.getByRole('button', { name: 'Menu' });
  await menu.tap();
  const dialog = page.getByRole('dialog', { name: 'Navigation' });
  const labels = dialog.getByRole('navigation').locator('a span');
  const delays = await labels.evaluateAll((items) =>
    items.map((item) => Number.parseFloat(getComputedStyle(item).animationDelay)),
  );
  expect(delays.length).toBeGreaterThan(1);
  expect(delays).toEqual(delays.toSorted((a, b) => a - b));
  expect(delays[0]).toBeLessThan(delays.at(-1)!);
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await menu.tap();
  for (const label of await labels.all()) await expect(label).toHaveCSS('animation-name', 'none');
});
