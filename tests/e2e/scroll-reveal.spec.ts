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
    window.scrollBy(0, target.getBoundingClientRect().top - innerHeight * 0.8);
    await afterPaint();
    const beforeThreshold = target.hasAttribute('data-revealed');
    const before = getComputedStyle(element);
    const paused = before.animationPlayState === 'paused';
    const preparedOpacity = Number(before.opacity);
    window.scrollBy(0, target.getBoundingClientRect().top - innerHeight * 0.6);
    await afterPaint();
    const started =
      target.hasAttribute('data-revealed') && getComputedStyle(element).animationPlayState === 'running';
    const effect = element.getAnimations()[0]?.effect;
    const firstFrame = effect instanceof KeyframeEffect && effect.getKeyframes()[0];
    const duration = effect?.getTiming().duration;
    const opacity = firstFrame ? Number(firstFrame.opacity) : 1;
    const transform = firstFrame ? String(firstFrame.transform) : 'none';

    const layoutTop = target.offsetTop;
    if (started) await Promise.all(element.getAnimations().map((animation) => animation.finished));
    window.scrollTo(0, 0);
    await afterPaint();
    window.scrollBy(0, target.getBoundingClientRect().top - innerHeight * 0.6);
    await afterPaint();
    return {
      initiallyOffscreen,
      beforeThreshold,
      paused,
      preparedOpacity,
      started,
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
    paused: true,
    started: true,
    stableLayout: true,
    replayed: false,
  });
  expect(result.duration).toBeGreaterThanOrEqual(450);
  expect(result.opacity).toBeLessThan(0.5);
  expect(result.preparedOpacity).toBeCloseTo(result.opacity);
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
  await expect(item).not.toHaveAttribute('data-reveal-pending', '');
  await expect(card).toHaveCSS('animation-name', 'none');
  await expect(card).toHaveCSS('opacity', '1');
});
