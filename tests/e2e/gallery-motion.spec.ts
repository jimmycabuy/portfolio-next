import { expect, test } from '@playwright/test';
import { visiblePhoto } from './galleryFixtures';

const fullPhoto = (slug: string) => (url: URL) =>
  url.searchParams.get('url') === `/media/photos/full/${slug}.webp` &&
  Number(url.searchParams.get('w')) >= 750;

test('swipes between photos and ignores short, vertical and cancelled drags', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'Swipe is a touch interaction.');
  await page.goto('/gallery');
  await page.getByTestId('photo-grid').getByRole('button').first().tap();
  const dialog = page.getByRole('dialog');
  const frame = dialog.getByTestId('lightbox-photo');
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
  await page.goto('/gallery');
  const first = await visiblePhoto(page, 0);
  let release: () => void = () => undefined;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(fullPhoto(first.slug), async (route) => {
    await gate;
    await route.continue();
  });

  try {
    await first.button.click();
    const dialog = page.getByRole('dialog', { name: first.title });
    const frame = dialog.getByTestId('lightbox-photo');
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

test('warms adjacent photographs and keeps a photo visible during a slow switch', async ({ page }) => {
  await page.goto('/gallery');
  const first = await visiblePhoto(page, 0);
  const second = await visiblePhoto(page, 1);
  let release: () => void = () => undefined;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(fullPhoto(second.slug), async (route) => {
    await gate;
    await route.continue();
  });
  const neighborRequested = page.waitForRequest((request) =>
    fullPhoto(second.slug)(new URL(request.url())),
  );

  try {
    await first.button.click();
    const dialog = page.getByRole('dialog');
    const frame = dialog.getByTestId('lightbox-photo');
    const initial = frame.locator('img[data-displayed]');
    await expect.poll(() => initial.getAttribute('alt')).toContain(first.title);
    await neighborRequested;
    await expect(frame.locator('img')).toHaveCount(3);
    const preloaded = await frame.locator(`img[src*="${second.slug}"]`).elementHandle();

    await dialog.getByRole('button', { name: 'Next', exact: true }).click();
    await expect(dialog.getByRole('status')).toContainText('2 /');
    await expect(frame.getByRole('img')).not.toHaveAttribute('data-ready');
    await expect(initial).toHaveAttribute('src', new RegExp(first.slug));
    await expect(initial).toHaveCSS('opacity', '1');
    release();

    await expect(frame.getByRole('img')).toHaveAttribute('data-displayed', 'true');
    await expect.poll(() => frame.getByRole('img').getAttribute('alt')).toContain(second.title);
    expect(await frame.getByRole('img').evaluate((node, original) => node === original, preloaded)).toBe(
      true,
    );
    await expect(frame.locator('img')).toHaveCount(3);
  } finally {
    release();
  }
});

test('does not warm adjacent photographs in data saver mode', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'connection', { value: { saveData: true } });
  });
  await page.goto('/gallery');
  const first = await visiblePhoto(page, 0);
  const second = await visiblePhoto(page, 1);
  await first.button.click();
  const dialog = page.getByRole('dialog');
  const frame = dialog.getByTestId('lightbox-photo');
  await expect(frame.getByRole('img')).toHaveAttribute('data-displayed', 'true');
  await expect(frame.locator('img')).toHaveCount(1);

  await dialog.getByRole('button', { name: 'Next', exact: true }).click();
  await expect.poll(() => frame.getByRole('img').getAttribute('alt')).toContain(second.title);
  await expect(frame.getByRole('img')).toHaveAttribute('data-displayed', 'true');
  await expect(frame.locator('img')).toHaveCount(1);
});

test('keeps the previous photograph when its neighbor cannot load', async ({ page }) => {
  await page.goto('/gallery');
  const first = await visiblePhoto(page, 0);
  const second = await visiblePhoto(page, 1);
  const third = await visiblePhoto(page, 2);
  await page.route(fullPhoto(second.slug), (route) => route.abort());
  await first.button.click();
  const dialog = page.getByRole('dialog');
  const current = dialog.getByTestId('lightbox-photo').locator('img[data-displayed]');
  await expect.poll(() => current.getAttribute('alt')).toContain(first.title);

  await dialog.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(dialog.getByRole('status')).toContainText('Photo unavailable');
  await expect(current).toHaveAttribute('src', new RegExp(first.slug));
  await expect(current).toHaveCSS('opacity', '1');
  await dialog.getByRole('button', { name: 'Next', exact: true }).click();
  await expect.poll(() => current.getAttribute('alt')).toContain(third.title);
});

test('plays the final photo transition after rapid swipes past a pending neighbor', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'Swipe is a touch interaction.');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/gallery');
  const first = await visiblePhoto(page, 0);
  const second = await visiblePhoto(page, 1);
  const third = await visiblePhoto(page, 2);
  const neighbor = fullPhoto(second.slug);
  let release: () => void = () => undefined;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(neighbor, async (route) => {
    await gate;
    await route.continue();
  });
  const neighborRequested = page.waitForRequest((request) => neighbor(new URL(request.url())));

  try {
    await first.button.tap();
    const dialog = page.getByRole('dialog');
    const frame = dialog.getByTestId('lightbox-photo');
    await expect
      .poll(() => frame.locator('img[data-displayed]').getAttribute('alt'))
      .toContain(first.title);
    await neighborRequested;

    await frame.evaluate((stage, title) => {
      stage.addEventListener('animationstart', (event) => {
        if (
          event.target instanceof HTMLImageElement &&
          event.target.hasAttribute('data-displayed') &&
          event.target.alt.includes(title)
        ) {
          stage.setAttribute('data-test-arrival-started', 'true');
        }
      });
      for (const pointerId of [21, 22]) {
        const swipe = { bubbles: true, pointerId, pointerType: 'touch', isPrimary: true, clientY: 120 };
        stage.dispatchEvent(new PointerEvent('pointerdown', { ...swipe, clientX: 170 }));
        stage.dispatchEvent(new PointerEvent('pointermove', { ...swipe, clientX: 70 }));
        stage.dispatchEvent(new PointerEvent('pointerup', { ...swipe, clientX: 70 }));
      }
    }, third.title);

    await expect(dialog.getByRole('status')).toContainText('3 /');
    const displayed = frame.locator('img[data-displayed]');
    await expect.poll(() => displayed.getAttribute('alt')).toContain(third.title);
    await expect(displayed).toHaveAttribute('data-direction', '1');
    await expect(frame).toHaveAttribute('data-test-arrival-started', 'true');
    await expect(frame).not.toHaveAttribute('data-dragging');
  } finally {
    release();
  }
});

test('closes before a pending photo arrives and restores focus to the opener', async ({ page }) => {
  await page.goto('/gallery');
  const first = await visiblePhoto(page, 0);
  const second = await visiblePhoto(page, 1);
  const third = await visiblePhoto(page, 2);
  const neighbor = fullPhoto(second.slug);
  let release: () => void = () => undefined;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(neighbor, async (route) => {
    await gate;
    await route.continue();
  });
  const neighborRequested = page.waitForRequest((request) => neighbor(new URL(request.url())));

  try {
    const opener = first.button;
    await opener.click();
    const dialog = page.getByRole('dialog');
    const frame = dialog.getByTestId('lightbox-photo');
    await expect
      .poll(() => frame.locator('img[data-displayed]').getAttribute('alt'))
      .toContain(first.title);
    await neighborRequested;

    await dialog.getByRole('button', { name: 'Next', exact: true }).click();
    await expect(dialog.getByRole('status')).toContainText('Loading photo');
    await dialog.getByRole('button', { name: 'Close', exact: true }).click();
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
    await expect(page.getByTestId('lightbox-photo').locator('img')).toHaveCount(0);
    release();

    await third.button.click();
    await expect(dialog.getByRole('status')).toContainText('3 /');
    await expect
      .poll(() => frame.locator('img[data-displayed]').getAttribute('alt'))
      .toContain(third.title);
  } finally {
    release();
  }
});

test('dismisses the lightbox by clicking or tapping the backdrop without catching photo interactions', async ({
  isMobile,
  page,
}) => {
  await page.goto('/gallery');
  const first = page.getByTestId('photo-grid').getByRole('button').first();
  const dialog = page.getByRole('dialog');
  const thumbnail = first.locator('img');
  await expect(thumbnail).toHaveCSS('pointer-events', 'none');
  await thumbnail.scrollIntoViewIfNeeded();
  const thumbnailBox = (await thumbnail.boundingBox())!;
  const center = {
    x: thumbnailBox.x + thumbnailBox.width / 2,
    y: thumbnailBox.y + thumbnailBox.height / 2,
  };
  if (isMobile) await page.touchscreen.tap(center.x, center.y);
  else await page.mouse.click(center.x, center.y);
  const frame = dialog.getByTestId('lightbox-photo');
  const activeImage = frame.locator('img[data-active]');
  await expect(activeImage).toHaveAttribute('data-ready', 'true');
  await expect(activeImage).toHaveCSS('pointer-events', 'none');
  if (isMobile) await frame.tap();
  else await frame.click();
  await expect(dialog).toBeVisible();

  const box = await dialog.boundingBox();
  const image = await frame.boundingBox();
  const outside = { x: Math.floor(box!.x / 2), y: Math.round(box!.y + box!.height / 2) };
  expect(outside.x).toBeLessThan(box!.x);

  if (!isMobile) {
    await page.mouse.move(image!.x + image!.width / 2, image!.y + image!.height / 2);
    await page.mouse.down();
    await page.mouse.move(outside.x, outside.y);
    await page.mouse.up();
    await expect(dialog).toBeVisible();
  }
  if (isMobile) await page.touchscreen.tap(outside.x, outside.y);
  else await page.mouse.click(outside.x, outside.y);
  await expect(dialog).toBeHidden();
  await expect(first).toBeFocused();
});
