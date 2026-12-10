import { expect, test } from '@playwright/test';

test('reveals offscreen editorial content once as it scrolls into view', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const title = page.getByRole('heading', { name: 'What I notice', exact: true });
  const result = await title.evaluate(async (element) => {
    const target = element.parentElement!;
    const afterPaint = () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      );
    await document.fonts.ready;
    await afterPaint();

    const initiallyOffscreen = target.getBoundingClientRect().top > innerHeight;
    const animationStart = new Promise<boolean>((resolve) =>
      element.addEventListener('animationstart', () => resolve(true), { once: true }),
    );
    const started = Promise.race([
      animationStart,
      new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 2000)),
    ]);
    window.scrollBy(0, target.getBoundingClientRect().top - innerHeight + 20);
    await afterPaint();
    const beforeThreshold = target.hasAttribute('data-revealed');
    window.scrollBy(0, 120);
    const event = await started;
    const effect = element.getAnimations()[0]?.effect;
    const firstFrame = effect instanceof KeyframeEffect && effect.getKeyframes()[0];
    const duration = effect?.getTiming().duration;
    const opacity = firstFrame ? Number(firstFrame.opacity) : 1;
    const transform = firstFrame ? String(firstFrame.transform) : 'none';

    const layoutTop = target.offsetTop;
    await Promise.all(element.getAnimations().map((animation) => animation.finished));
    window.scrollTo(0, 0);
    await afterPaint();
    window.scrollBy(0, target.getBoundingClientRect().top - innerHeight + 140);
    await afterPaint();
    return {
      initiallyOffscreen,
      beforeThreshold,
      started: Boolean(event),
      duration,
      opacity,
      transform,
      stableLayout: target.offsetTop === layoutTop,
      replayed: element.getAnimations().length > 0,
    };
  });

  expect(result).toMatchObject({
    initiallyOffscreen: true,
    beforeThreshold: false,
    started: true,
    stableLayout: true,
    replayed: false,
  });
  expect(result.duration).toBeGreaterThanOrEqual(450);
  expect(result.opacity).toBeLessThan(0.5);
  expect(result.transform).toContain('translateY');
});

test('keeps below-fold project cards visible without animating in reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const card = page.getByRole('link', { name: /Evidensy/i });
  const item = card.locator('..');
  await card.scrollIntoViewIfNeeded();
  await expect(card).toBeInViewport();
  await expect(item).not.toHaveAttribute('data-entered', '');
  await expect(item).toHaveCSS('animation-name', 'none');
  await expect(item).toHaveCSS('opacity', '1');
});
