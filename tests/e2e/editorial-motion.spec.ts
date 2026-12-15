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

test('keeps the desktop navigation line aligned across routes and after resize', async ({
  isMobile,
  page,
}) => {
  test.skip(isMobile, 'Desktop section indicator');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/projects');
  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  const marker = (name: string) => nav.getByRole('link', { name, exact: true });
  const underline = (name: string) =>
    marker(name).evaluate((link) => {
      const style = getComputedStyle(link, '::after');
      return {
        fullWidth: new DOMMatrix(style.transform).a === 1,
        color: style.backgroundColor,
        inset: [style.left, style.right],
        transitionDuration: style.transitionDuration,
      };
    });
  const assertMarker = async (label: string) => {
    await expect(marker(label)).toHaveAttribute('aria-current', 'page');
    await expect
      .poll(() => underline(label))
      .toMatchObject({
        fullWidth: true,
        color: 'rgb(217, 58, 50)',
        inset: ['0px', '0px'],
      });
  };
  await assertMarker('Work');
  await marker('About').hover();
  await expect.poll(async () => (await underline('About')).fullWidth).toBe(true);
  await expect.poll(async () => (await underline('About')).color).toBe('rgb(25, 25, 25)');
  await marker('About').evaluate((link) => {
    link.addEventListener('transitionrun', (event) => {
      if (
        event instanceof TransitionEvent &&
        event.pseudoElement === '::after' &&
        event.propertyName === 'transform'
      ) {
        link.setAttribute('data-underline-restarted', '');
      }
    });
  });
  await marker('About').click();
  await assertMarker('About');
  await expect(marker('About')).not.toHaveAttribute('data-underline-restarted', '');
  await page.setViewportSize({ width: 900, height: 800 });
  await assertMarker('About');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await nav.getByRole('link', { name: 'Photography', exact: true }).click();
  await assertMarker('Photography');
  expect(Number.parseFloat((await underline('Photography')).transitionDuration)).toBeLessThan(0.001);
});
