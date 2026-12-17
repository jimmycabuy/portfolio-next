import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('crops Escape horizontally and Skatepark vertically with independent positions', async ({
  page,
}) => {
  await page.goto('/gallery#framing-studies');
  const study = page.getByRole('region', { name: /Framing Studies/ });
  const image = study.getByRole('img');
  const slider = study.getByRole('slider');
  const desktop = study.getByRole('button', { name: 'Landscape 3:2' });
  const mobile = study.getByRole('button', { name: 'Portrait 2:3' });
  const cropGuide = study.getByRole('button', { name: 'Crop guide' });
  const finalCrop = study.getByRole('button', { name: 'Final crop' });
  const picture = image.locator('..');
  const stage = picture.locator('..');
  const inset = (side: string) =>
    stage.evaluate((element, key) => parseFloat(element.style.getPropertyValue(key)), '--crop-' + side);

  await expect(image).toHaveAttribute('src', /escape\.webp/);
  await expect(image).toBeInViewport();
  await expect(image).toHaveCSS('pointer-events', 'none');
  await expect(mobile).toHaveAttribute('aria-pressed', 'true');
  await expect(slider).toHaveValue('52');
  await slider.press('Home');
  await expect(slider).toHaveAttribute('aria-valuetext', '0% from the left');
  await finalCrop.click();
  await expect(picture).not.toHaveCSS('clip-path', 'none');
  expect(await inset('right')).toBeCloseTo(55.56, 1);
  expect(await inset('left')).toBe(0);
  await slider.press('End');
  expect(await inset('right')).toBe(0);
  expect(await inset('left')).toBeCloseTo(55.56, 1);

  await desktop.click();
  await expect(image).toHaveAttribute('src', /skatepark\.webp/);
  await expect(slider).toBeEnabled();
  await expect(slider).toHaveValue('69');
  expect(await picture.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a)).toBeCloseTo(
    2.25,
    2,
  );
  await slider.press('Home');
  await expect(slider).toHaveAttribute('aria-valuetext', '0% from the top');
  expect(await inset('bottom')).toBeCloseTo(55.56, 1);
  expect(await inset('top')).toBe(0);
  await slider.press('End');
  expect(await inset('bottom')).toBe(0);
  expect(await inset('top')).toBeCloseTo(55.56, 1);

  await cropGuide.click();
  const guide = stage.locator('div[aria-hidden="true"]');
  const box = await guide.boundingBox();
  expect(box!.width / box!.height).toBeCloseTo(1.5, 1);
  await mobile.click();
  const portraitBox = await guide.boundingBox();
  expect(portraitBox!.width / portraitBox!.height).toBeCloseTo(2 / 3, 1);
  await expect(slider).toHaveValue('100');
  await study.getByRole('button', { name: 'Reset' }).click();
  await expect(slider).toHaveValue('52');
  await expect(study.getByRole('img')).toHaveCount(1);
});

test('opens the upright Luna Park landscape from the existing photo link', async ({ page }) => {
  await page.goto('/gallery#photo=luna-park');
  const image = page.getByRole('dialog').getByRole('img');
  await expect(image).toHaveAttribute('src', /luna-park\.webp/);
  await expect
    .poll(() =>
      image.evaluate((img: HTMLImageElement) => {
        return img.naturalHeight ? img.naturalWidth / img.naturalHeight : 0;
      }),
    )
    .toBeCloseTo(1.5, 1);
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
