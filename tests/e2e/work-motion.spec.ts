import { expect, test } from '@playwright/test';

test('masks incoming Work previews without replacing the floating frame', async ({ page, isMobile }) => {
  test.skip(isMobile, 'The floating preview is for a fine pointer.');
  await page.goto('/projects#independent');
  await page.getByRole('link', { name: /thedailyjim/ }).hover();
  const preview = page.getByTestId('pointer-preview');
  await expect(preview.getByText('thedailyjim', { exact: true })).toBeVisible();
  const frame = await preview.elementHandle();
  await page.getByRole('link', { name: /uwork/i }).hover();
  await expect(preview.getByText('Uwork', { exact: true })).toBeVisible();
  await expect(preview.getByText('thedailyjim', { exact: true })).toHaveCount(0);
  expect(await preview.evaluate((element, original) => element === original, frame)).toBe(true);
});

test('opens the project on the first tap without creating a cursor preview', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'This exercises a touch viewport.');
  await page.goto('/projects#independent');
  await page.getByRole('link', { name: /uwork/i }).tap();
  await expect(page.getByRole('heading', { name: 'Uwork', exact: true })).toBeVisible();
  await expect(page.getByTestId('pointer-preview')).toHaveCount(0);
});

test('shows reading progress over an opaque track in both scroll directions', async ({ page }) => {
  await page.goto('/projects/evidensy');
  const track = page.getByTestId('case-progress-track');
  const progress = page.getByTestId('case-progress');
  await expect(track).toHaveAttribute('aria-hidden', 'true');
  await expect(track).toHaveCSS('background-color', 'rgb(248, 247, 244)');
  await expect(track).toHaveCSS('pointer-events', 'none');
  const scale = () =>
    progress.evaluate((element) => new DOMMatrixReadOnly(getComputedStyle(element).transform).a);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect.poll(scale).toBeGreaterThan(0.9);
  await page.evaluate(() => window.scrollTo(0, 100));
  await expect.poll(scale).toBeLessThan(0.5);
  expect(
    await track.evaluate((element) => {
      const bounds = element.getBoundingClientRect();
      return { top: bounds.top, fullWidth: Math.abs(bounds.width - window.innerWidth) < 1 };
    }),
  ).toEqual({ top: 0, fullWidth: true });
});

test('keeps the Work section dividers and labels aligned during rapid switches', async ({
  page,
  isMobile,
}) => {
  if (!isMobile) await page.setViewportSize({ width: 1440, height: 1100 });
  await page.goto('/projects#selected');
  await page.evaluate(() => document.fonts.ready);
  const nav = page.getByRole('navigation', { name: 'Work sections' });
  const selected = nav.getByRole('link', { name: 'Selected', exact: true });
  const independent = nav.getByRole('link', { name: 'Independent', exact: true });
  const selectedSection = page.getByRole('region', { name: /^Selected/ });
  const independentSection = page.getByRole('region', { name: 'Independent', exact: true });
  const position = (region: typeof selectedSection) =>
    region
      .locator(':scope > div')
      .first()
      .evaluate((divider) => {
        const rule = divider.getBoundingClientRect();
        const label = divider.firstElementChild!.getBoundingClientRect();
        return { ruleX: rule.x, ruleY: rule.y, labelX: label.x, labelY: label.y };
      });

  await expect(selected).toHaveAttribute('aria-current', 'location');
  const start = await position(selectedSection);
  for (const [link, section, hash] of [
    [independent, independentSection, 'independent'],
    [selected, selectedSection, 'selected'],
    [independent, independentSection, 'independent'],
    [selected, selectedSection, 'selected'],
  ] as const) {
    if (isMobile) await link.tap();
    else await link.click();
    await expect(page).toHaveURL(new RegExp(`#${hash}$`));
    await expect(link).toHaveAttribute('aria-current', 'location');
    const current = await position(section);
    for (const axis of ['ruleX', 'ruleY', 'labelX', 'labelY'] as const) {
      expect(Math.abs(current[axis] - start[axis]), axis).toBeLessThanOrEqual(1);
    }
  }

  for (const [section, title] of [
    [selectedSection, /^Selected$/],
    [independentSection, /^Independent$/],
  ] as const) {
    const heading = section.getByRole('heading', { name: title, level: 2 });
    await expect(heading).toBeVisible();
    expect((await heading.boundingBox())!.height).toBeGreaterThan(30);
  }
});

test('restores Independent after opening a project and using browser history', async ({
  page,
  isMobile,
}) => {
  await page.goto('/projects');
  const independent = page.getByRole('navigation', { name: 'Work sections' }).getByRole('link', {
    name: 'Independent',
    exact: true,
  });
  const project = page.getByRole('link', { name: /uwork/i });

  if (isMobile) await independent.tap();
  else await independent.click();
  await expect(page).toHaveURL(/\/projects#independent$/);
  await expect(independent).toHaveAttribute('aria-current', 'location');
  if (isMobile) await project.tap();
  else await project.click();
  await expect(page.getByRole('heading', { name: 'Uwork', level: 1, exact: true })).toBeVisible();

  await page.goBack();
  await expect(page).toHaveURL(/\/projects#independent$/);
  await expect(page.getByRole('heading', { name: 'Work', level: 1, exact: true })).toBeVisible();
  await expect(independent).toHaveAttribute('aria-current', 'location');
  await expect(project).toBeInViewport();

  await page.goForward();
  await expect(page).toHaveURL(/\/projects\/uwork$/);
  await expect(page.getByRole('heading', { name: 'Uwork', level: 1, exact: true })).toBeVisible();
});
