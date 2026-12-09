import { expect, test } from '@playwright/test';

test('swipes between photos and ignores short, vertical and cancelled drags', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'Swipe is a touch interaction.');
  await page.goto('/gallery');
  await page.getByTestId('photo-grid').getByRole('button').first().tap();
  const dialog = page.getByRole('dialog');
  const frame = dialog.locator('picture');
  const active = frame.getByRole('img');
  const gesture = { pointerId: 7, pointerType: 'touch', isPrimary: true };

  async function swipe(dx: number, dy: number, cancel = false) {
    await frame.dispatchEvent('pointerdown', { ...gesture, clientX: 120, clientY: 120 });
    await frame.dispatchEvent('pointermove', {
      ...gesture,
      clientX: 120 + dx,
      clientY: 120 + dy,
    });
    if (!cancel && Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      await expect(frame).toHaveAttribute('data-dragging', 'true');
    }
    await frame.dispatchEvent(cancel ? 'pointercancel' : 'pointerup', {
      ...gesture,
      clientX: 120 + dx,
      clientY: 120 + dy,
    });
    await expect(frame).not.toHaveAttribute('data-dragging');
  }

  await swipe(-24, 0);
  await swipe(-62, 95);
  await swipe(-86, 8, true);
  await expect(dialog.getByRole('status')).toContainText('1 /');

  await swipe(-86, 8);
  await expect(dialog.getByRole('status')).toContainText('2 /');
  await expect(active).toHaveAttribute('data-direction', '1');
  await swipe(86, 8);
  await expect(dialog.getByRole('status')).toContainText('1 /');
  await expect(active).toHaveAttribute('data-direction', '-1');

  await frame.dispatchEvent('pointerdown', { ...gesture, clientX: 120, clientY: 120 });
  await frame.dispatchEvent('pointermove', { ...gesture, clientX: 34, clientY: 128 });
  await expect(frame).toHaveAttribute('data-dragging', 'true');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await page.getByTestId('photo-grid').getByRole('button').first().tap();
  await expect(frame).not.toHaveAttribute('data-dragging');
  expect(
    await frame.evaluate((element: HTMLElement) => element.style.getPropertyValue('--swipe-x')),
  ).toBe('');
});

test('keeps focus and photo controls usable with or without animation', async ({ page }) => {
  await page.goto('/gallery');
  const first = page.getByTestId('photo-grid').getByRole('button').first();
  const dialog = page.getByRole('dialog');
  const close = dialog.getByRole('button', { name: 'Close', exact: true });

  await first.focus();
  await page.keyboard.press('Enter');
  await expect(close).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowRight');
  await expect(dialog.getByRole('status')).toContainText('1 /');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(first).toBeFocused();

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.keyboard.press('Enter');
  await expect(close).toBeFocused();
  await expect(dialog).toHaveCSS('animation-name', 'none');
  await expect(dialog.getByRole('img')).toHaveCSS('animation-name', 'none');
  await close.click();
  await expect(dialog).toBeHidden();
  await expect(first).toBeFocused();
});

test('reserves the lightbox frame while its full photograph is loading', async ({ page }) => {
  let release: () => void = () => undefined;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(
    (url) => decodeURIComponent(url.href).includes('/media/photos/full/agafay.webp'),
    async (route) => {
      await gate;
      await route.continue();
    },
  );

  try {
    await page.goto('/gallery');
    await page.getByTestId('photo-grid').getByRole('button').first().click();
    const dialog = page.getByRole('dialog', { name: 'Agafay Desert' });
    const frame = dialog.locator('picture');
    const active = frame.getByRole('img');
    await expect(active).not.toHaveAttribute('data-ready');
    const pendingHeight = await frame.evaluate((element) => element.clientHeight);
    expect(pendingHeight).toBeGreaterThan(0);

    release();
    await expect(active).toHaveAttribute('data-ready', 'true');
    const readyHeight = await frame.evaluate((element) => element.clientHeight);
    expect(readyHeight).toBe(pendingHeight);
  } finally {
    release();
  }
});
