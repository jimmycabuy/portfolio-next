import { expect, test } from '@playwright/test';

test('shows a vermilion point and trailing ring on desktop without intercepting links', async ({
  isMobile,
  page,
}) => {
  test.skip(isMobile, 'The experiment only enhances a fine primary pointer.');
  await page.goto('/');
  const cursor = page.getByTestId('desktop-cursor');
  const root = page.locator('html');
  const point = cursor.locator('span').first();
  const ring = cursor.locator('span').last();

  await expect(cursor).toBeHidden();
  await page.mouse.move(160, 235);
  await expect(cursor).toBeVisible();
  await expect(cursor).toHaveCSS('pointer-events', 'none');
  await expect(root).toHaveCSS('cursor', 'none');
  expect(await point.evaluate((element) => getComputedStyle(element, '::after').backgroundColor)).toBe(
    'rgb(217, 58, 50)',
  );

  const observed = ring.evaluate(
    (element) =>
      new Promise<number>((resolve) => {
        const observer = new MutationObserver(() => {
          observer.disconnect();
          resolve(new DOMMatrix(element.style.transform).m41);
        });
        observer.observe(element, { attributeFilter: ['style'] });
      }),
  );
  await page.mouse.move(520, 325);
  expect(await observed).toBeLessThan(520);
  await expect.poll(() => point.evaluate((el) => new DOMMatrix(el.style.transform).m41)).toBe(520);
  await expect.poll(() => ring.evaluate((el) => new DOMMatrix(el.style.transform).m41)).toBe(520);

  const work = page.getByRole('link', { name: 'Work', exact: true }).first();
  await work.hover();
  await expect(cursor).toHaveAttribute('data-interactive', '');
  await work.click();
  await expect(page).toHaveURL(/\/projects\/?$/);
  await page.keyboard.press('Tab');
  await expect(cursor).toBeHidden();
  await expect(root).not.toHaveCSS('cursor', 'none');
});

test('keeps the native cursor on touch and in reduced motion', async ({ isMobile, page }) => {
  const cursor = page.getByTestId('desktop-cursor');
  const root = page.locator('html');
  await page.emulateMedia({ reducedMotion: isMobile ? 'no-preference' : 'reduce' });
  await page.goto('/gallery');
  await page.getByTestId('photo-grid').getByRole('button').first().click();
  const close = page.getByRole('dialog').getByRole('button', { name: 'Close', exact: true });
  if (!isMobile) await close.hover();
  await expect(cursor).toBeHidden();
  await expect(root).not.toHaveCSS('cursor', 'none');
  await expect(close).not.toHaveCSS('cursor', 'none');
});

test('draws the site cursor above the gallery dialog and its backdrop', async ({ isMobile, page }) => {
  test.skip(isMobile, 'The cursor enhances a fine primary pointer only.');
  await page.goto('/gallery');
  const cursor = page.getByTestId('desktop-cursor');
  const tile = page.getByTestId('photo-grid').getByRole('button').first();
  await tile.click();

  const dialog = page.getByRole('dialog');
  const close = dialog.getByRole('button', { name: 'Close', exact: true });
  await close.hover();
  await expect(cursor).toBeVisible();
  await expect(page.locator('[data-testid="desktop-cursor"]:popover-open')).toHaveCount(1);
  await expect(close).toHaveCSS('cursor', 'none');
  await expect(cursor).toHaveAttribute('data-interactive', '');

  await page.mouse.move(2, 2);
  await expect(cursor).toBeVisible();
  await expect
    .poll(() => dialog.evaluate((el) => getComputedStyle(el, '::backdrop').cursor))
    .toBe('none');
  await expect(cursor).not.toHaveAttribute('data-interactive', '');
  await page.mouse.click(2, 2);
  await expect(dialog).toBeHidden();
  await expect(cursor).not.toHaveAttribute('popover');
  await expect(tile).toBeFocused();
});

test('uses the site cursor while dragging Crop position without losing keyboard control', async ({
  isMobile,
  page,
}) => {
  test.skip(isMobile, 'The cursor enhances a fine primary pointer only.');
  await page.goto('/gallery#framing-studies');
  const cursor = page.getByTestId('desktop-cursor');
  const slider = page.getByRole('slider', { name: /Crop position/ });
  await slider.hover();
  await expect(cursor).toBeVisible();
  await expect(cursor).toHaveAttribute('data-interactive', '');
  await expect(slider).toHaveCSS('cursor', 'none');

  const box = (await slider.boundingBox())!;
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + box.width * 0.53, y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.9, y, { steps: 5 });
  await expect(cursor).toBeVisible();
  await page.mouse.up();
  expect(Number(await slider.inputValue())).toBeGreaterThan(80);

  await slider.press('Home');
  await expect(cursor).toBeHidden();
  await expect(slider).toHaveValue('0');
});
