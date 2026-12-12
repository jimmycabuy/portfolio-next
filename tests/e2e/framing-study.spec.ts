import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('lets the visitor compose and preview the real crop', async ({ page }) => {
  await page.goto('/gallery#framing-studies');
  const study = page.getByRole('region', { name: /Framing Studies/ });
  const image = study.getByRole('img', { name: /Golden Gate Bridge/ });
  const slider = study.getByRole('slider');
  const desktop = study.getByRole('button', { name: 'Desktop 3:2' });
  const mobile = study.getByRole('button', { name: 'Mobile 4:5' });
  const finalCrop = study.getByRole('button', { name: 'Final crop' });

  await expect(image).toBeInViewport();
  await expect(mobile).toHaveAttribute('aria-pressed', 'true');
  await expect(slider).toHaveValue('75');
  await slider.focus();
  await slider.press('Home');
  await expect(slider).toHaveValue('0');

  await finalCrop.click();
  const picture = image.locator('..');
  await expect(picture).toHaveCSS('clip-path', /inset\(0px 46\.\d+% 0px 0%\)/);
  await slider.focus();
  await slider.press('End');
  await expect(slider).toHaveValue('100');
  await expect(picture).toHaveCSS('clip-path', /inset\(0px 0% 0px 46\.\d+%\)/);

  await desktop.click();
  await expect(slider).toBeDisabled();
  await expect(picture).toHaveCSS('clip-path', /^inset\(0px 0%(?: 0px 0%)?\)$/);
  await mobile.click();
  await study.getByRole('button', { name: 'Reset' }).click();
  await expect(slider).toHaveValue('75');
  await expect(study.getByRole('img')).toHaveCount(1);
});

test('framing stays in the viewport on a narrow phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/gallery#framing-studies');
  const study = page.getByRole('region', { name: /Framing Studies/ });
  const slider = study.getByRole('slider');
  await slider.scrollIntoViewIfNeeded();
  await expect(slider).toBeInViewport();
  await expect(study.getByRole('img')).toBeInViewport({ ratio: 0.65 });
  await study.getByRole('button', { name: 'Final crop' }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await expect(study.getByRole('button', { name: 'Final crop' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  const accessibility = await new AxeBuilder({ page })
    .include('#framing-studies')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(accessibility.violations).toEqual([]);
});
