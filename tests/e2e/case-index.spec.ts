import { expect, test } from '@playwright/test';

test('jumps to any brand, preserves focused navigation and tracks the chapter', async ({
  isMobile,
  page,
}) => {
  await page.goto('/projects/decathlon-expert-brands');
  const index = page.getByRole('navigation', { name: 'On this page' });
  await expect(index.getByRole('link')).toHaveCount(5);
  const simond = index.getByRole('link', { name: 'SIMOND' });
  if (isMobile) await simond.tap();
  else {
    await simond.focus();
    await expect(simond).toHaveCSS('outline-style', 'solid');
    await page.keyboard.press('Enter');
  }
  await expect(page).toHaveURL(/#chapter-simond$/);
  await expect(simond).toHaveAttribute('aria-current', 'location');
  await expect(page.getByRole('heading', { name: 'SIMOND', exact: true })).toBeInViewport();

  const later = page.getByRole('region', { name: 'VAN RYSEL', exact: true });
  await later.evaluate((section) => section.scrollIntoView());
  const vanRysel = index.getByRole('link', { name: 'VAN RYSEL', exact: true });
  await expect(vanRysel).toHaveAttribute('aria-current', 'location');
  await expect(page).toHaveURL(/#chapter-simond$/);
  await vanRysel.click();
  await expect(page).toHaveURL(/#chapter-van-rysel$/);
  await page.goBack();
  await expect(page).toHaveURL(/#chapter-simond$/);
  await expect(simond).toHaveAttribute('aria-current', 'location');
});

test('direct chapter links clear the sticky index at compact mobile widths', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/projects/decathlon-expert-brands#chapter-solognac');
  const index = page.getByRole('navigation', { name: 'On this page' });
  const title = page.getByRole('heading', { name: 'SOLOGNAC', exact: true });
  await expect(title).toBeInViewport();
  await expect(index.getByRole('link', { name: 'SOLOGNAC' })).toHaveAttribute(
    'aria-current',
    'location',
  );
  const nav = await index.boundingBox();
  const heading = await title.boundingBox();
  expect(heading!.y).toBeGreaterThan(nav!.y + nav!.height);
  const section = page.locator('#chapter-solognac');
  await expect
    .poll(async () =>
      Math.abs(
        (await section.boundingBox())!.y -
          ((await index.boundingBox())!.y + (await index.boundingBox())!.height),
      ),
    )
    .toBeLessThan(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
});

test('renders only the existing media sections for a non-Decathlon case', async ({ page }) => {
  await page.goto('/projects/uwork#screens-app');
  const index = page.getByRole('navigation', { name: 'On this page' });
  await expect(index.getByRole('link')).toHaveText(['Overview', 'App screens']);
  await expect(index.getByRole('link', { name: 'App screens' })).toHaveAttribute(
    'aria-current',
    'location',
  );
  await expect(page.getByRole('region', { name: 'App screens' })).toBeInViewport();
});

test('keeps the C2C index pinned when returning to Overview', async ({ isMobile, page }) => {
  await page.goto('/projects/decathlon-c2c');
  const index = page.getByRole('navigation', { name: 'On this page' });
  await expect(index).toBeVisible();

  for (const id of ['chapter-seller-journey', 'overview', 'chapter-seller-journey', 'overview']) {
    const link = index.locator(`a[href="#${id}"]`);
    if (isMobile) await link.tap();
    else await link.click();
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
    await expect(link).toHaveAttribute('aria-current', 'location');
    await expect.poll(async () => Math.abs((await index.boundingBox())!.y - 2)).toBeLessThan(2);
    const anchor = page.locator(`#${id}`);
    await expect(anchor).toHaveCSS('outline-style', 'none');
    const section = await anchor.boundingBox();
    const nav = await index.boundingBox();
    expect(section!.y).toBeGreaterThanOrEqual(nav!.y + nav!.height - 1);
  }
});

const indexedProjects = [
  'decathlon-c2c',
  'decathlon-expert-brands',
  'evidensy',
  'jimpad',
  'uwork',
  'thedailyjim',
];

for (const project of indexedProjects) {
  test(`aligns the mobile section divider with the index for ${project}`, async ({ isMobile, page }) => {
    test.skip(!isMobile, 'Mobile anchor alignment only');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`/projects/${project}`);
    const index = page.getByRole('navigation', { name: 'On this page' });
    const links = await index.getByRole('link').all();
    expect(links.length).toBeGreaterThan(1);

    const study = page.locator('article');
    await expect
      .poll(() => study.evaluate((element) => element.style.getPropertyValue('--case-index-height')))
      .toMatch(/px$/);

    let overviewRule: { top: number; numberTop: number } | undefined;
    for (const link of [...links, links[0]!]) {
      const hash = (await link.getAttribute('href'))!;
      await link.tap();
      await expect(page).toHaveURL(new RegExp(`${hash}$`));
      await expect(link).toHaveAttribute('aria-current', 'location');

      const geometry = () =>
        index.evaluate((nav, target) => {
          const rule = document.querySelector(target)?.firstElementChild;
          if (!rule) throw new Error('Missing divider');
          const walker = document.createTreeWalker(rule, NodeFilter.SHOW_TEXT);
          let number = walker.nextNode();
          while (number && !/^\d+$/.test(number.textContent?.trim() ?? '')) {
            number = walker.nextNode();
          }
          if (!number) throw new Error('Missing divider number');
          const range = document.createRange();
          range.selectNodeContents(number);

          const top = rule.getBoundingClientRect().top;
          return {
            top,
            numberTop: range.getBoundingClientRect().top,
            gap: Math.abs(top - nav.getBoundingClientRect().bottom),
          };
        }, hash);

      await expect.poll(async () => (await geometry()).gap).toBeLessThan(2);
      const measured = await geometry();
      overviewRule ??= measured;
      expect(Math.abs(measured.top - overviewRule.top)).toBeLessThan(2);
      expect(Math.abs(measured.numberTop - overviewRule.numberTop)).toBeLessThan(2);
    }
  });
}
