import { expect, test } from '@playwright/test';

test('keeps the gallery still behind the lightbox and restores scrolling after close', async ({
  page,
  context,
  isMobile,
  browserName,
}) => {
  await page.goto('/gallery');
  const tile = page.getByTestId('photo-grid').getByRole('button').nth(6);
  await tile.scrollIntoViewIfNeeded();
  await tile.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  const scrollY = () => page.evaluate(() => window.scrollY);
  const position = await scrollY();
  expect(position).toBeGreaterThan(0);

  const root = page.locator('html');
  await expect(root).toHaveCSS('overflow-y', 'hidden');
  await expect(page.locator('body')).toHaveCSS('overflow-y', 'hidden');

  const touch = isMobile && browserName === 'chromium' ? await context.newCDPSession(page) : null;
  const scroll = async () => {
    if (touch) {
      const x = 70;
      await touch.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [{ x, y: 680 }],
      });
      for (const y of [630, 570, 510, 450, 390]) {
        await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] });
      }
      await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } else {
      await page.mouse.move(2, 90);
      await page.mouse.wheel(0, 500);
    }
  };
  const hasScrollGesture = !(browserName === 'webkit' && isMobile);
  if (hasScrollGesture) {
    await scroll();
    await page.evaluate(
      () =>
        new Promise((resolve) => {
          requestAnimationFrame(() => requestAnimationFrame(resolve));
        }),
    );
    expect(await scrollY()).toBe(position);
  }

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(tile).toBeFocused();
  await expect(root).not.toHaveCSS('overflow-y', 'hidden');
  await expect(page.locator('body')).not.toHaveCSS('overflow-y', 'hidden');
  expect(await scrollY()).toBe(position);

  if (hasScrollGesture) {
    await scroll();
    await expect.poll(scrollY).toBeGreaterThan(position);
  }
  await touch?.detach();
});
