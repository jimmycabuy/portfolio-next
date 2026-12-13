import { expect, test } from '@playwright/test';
import { visiblePhoto } from './galleryFixtures';
import AxeBuilder from '@axe-core/playwright';
test('opens projects from Home and Work and returns to the right section', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Jimmy Cabuy', exact: true })).toBeVisible();
  if (process.env.PW_CAPTURE === '1') {
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({
      path: '/tmp/portfolio-' + test.info().project.name + '.png',
      animations: 'disabled',
    });
  }
  await expect(page.getByRole('img', { name: /portrait of Jimmy/i })).toHaveJSProperty('complete', true);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  const selected = page.getByRole('region', { name: 'Selected work' });
  await expect(selected.getByRole('link')).toHaveCount(4);
  await selected.getByRole('link', { name: 'All projects', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Work', exact: false }).first()).toBeVisible();
  await expect(page.locator('main a[href^="/projects/"]')).toHaveCount(6);
  await page.goto('/');
  const featured = selected.getByRole('link', { name: /^Decathlon C2C/ });
  await featured.getByTestId('featured-cover').click();
  await expect(page.getByRole('heading', { name: 'Decathlon / C2C', exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Visit the marketplace' })).toHaveAttribute(
    'href',
    'https://c2c.decathlon.be/',
  );
  const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(breadcrumb.locator('[aria-current="page"]')).toHaveText('Decathlon C2C');
  await page.getByRole('link', { name: 'Back to Work', exact: true }).click();
  await expect(page).toHaveURL(/projects\/?#selected$/);
  await page.getByRole('link', { name: /Expert Brands/ }).click();
  await expect(
    page.getByRole('heading', { name: 'Decathlon / Expert Brands', exact: true }),
  ).toBeVisible();
  await expect(
    page
      .getByRole('region', { name: 'Overview', exact: true })
      .getByRole('link', { name: 'VAN RYSEL', exact: true }),
  ).toHaveAttribute('href', 'https://www.vanrysel.com/en-GB');
  await expect(page.locator('img[src*="simond-public"]')).toHaveCount(0);
  await expect(page.locator('main')).not.toContainText(/à préciser|visuel public|to be confirmed/i);
  await page.goto('/projects');
  await page
    .getByRole('navigation', { name: 'Work sections' })
    .getByRole('link', { name: 'Independent' })
    .click();
  await expect(page).toHaveURL(/projects\/?#independent$/);
  await expect(
    page.getByRole('navigation', { name: 'Work sections' }).getByRole('link', { name: 'Independent' }),
  ).toHaveAttribute('aria-current', 'location');
  for (const [slug, title] of [
    ['uwork', 'Uwork'],
    ['jimpad', 'Jim’s Pad'],
  ] as const) {
    await page.getByRole('link', { name: new RegExp(title, 'i') }).click();
    await expect(page).toHaveURL(new RegExp(`/projects/${slug}/?$`));
    await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
    if (slug === 'uwork') {
      await expect(page.getByRole('region', { name: 'App screens' }).getByRole('img')).toHaveCount(6);
      await expect(page.getByRole('region', { name: /desktop|mobile screenshots/i })).toHaveCount(0);
    } else {
      await expect(page.getByRole('img', { name: /mobile screenshot/ }).first()).toBeVisible();
    }
    await page.getByRole('link', { name: 'Back to Work', exact: true }).click();
    await expect(page).toHaveURL(/projects\/?#independent$/);
  }
  await page.getByRole('link', { name: /thedailyjim/ }).click();
  await expect(page.getByRole('heading', { name: 'thedailyjim', exact: true })).toBeVisible();
  await expect(page.getByText('2024', { exact: true })).toBeVisible();
  await expect(page.getByRole('img', { name: /studio homepage with a row/ })).toBeVisible();
  await expect(page.getByRole('img', { name: /studio photo viewer/ })).toBeVisible();
  await expect(page.getByRole('img', { name: /studio homepage on a phone/ })).toBeVisible();
  for (const [region, device] of [
    ['Desktop screenshots', 'desktop'],
    ['Mobile screenshots', 'mobile'],
  ] as const) {
    const screenshots = page.getByRole('region', { name: region });
    await expect(
      screenshots.getByRole('img', { name: `The studio About me section on ${device}` }),
    ).toBeVisible();
    await expect(screenshots.getByRole('img', { name: `The studio footer on ${device}` })).toBeVisible();
  }
  await expect(page.getByRole('link', { name: 'Back to Work' })).toHaveAttribute(
    'href',
    '/projects#independent',
  );
});
test('loads the gallery progressively and restores focus after viewing', async ({ page }) => {
  await page.goto('/gallery');
  const first = await visiblePhoto(page, 0);
  const second = await visiblePhoto(page, 1);
  const buttons = first.button;
  await expect(buttons).toBeVisible();
  await expect(page.getByTestId('photo-grid').locator('li')).toHaveCount(20);
  await buttons.click();
  const viewer = page.getByRole('dialog', { name: first.title, exact: true });
  await expect(viewer).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('dialog', { name: second.title, exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Previous', exact: true }).click();
  await expect(viewer).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(viewer).not.toBeVisible();
  await expect(buttons).toBeFocused();
  await page.getByRole('button', { name: /Show more photos/ }).click();
  await expect(page.getByTestId('photo-grid').locator('li')).toHaveCount(40);
});
test('handles mobile navigation without horizontal overflow', async ({ page, isMobile }) => {
  await page.goto('/');
  if (isMobile) {
    const button = page.getByRole('button', { name: 'Menu' });
    await button.click();
    const menu = page.getByRole('dialog', { name: 'Navigation' });
    await expect(menu).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(button).toBeFocused();
    await button.click();
    await menu.getByRole('link', { name: 'About' }).click();
    await expect(menu).not.toBeVisible();
  } else
    await page
      .getByRole('navigation', { name: 'Main navigation' })
      .getByRole('link', { name: 'About' })
      .click();
  await expect(page.getByRole('heading', { name: 'About', exact: true })).toBeVisible();
  for (const path of [
    '/',
    '/projects',
    '/projects/decathlon-expert-brands',
    '/projects/uwork',
    '/projects/jimpad',
    '/about',
    '/gallery',
    '/contact',
  ]) {
    await page.goto(path);
    const sizes = await page.evaluate(() => ({
      body: document.documentElement.scrollWidth,
      view: window.innerWidth,
    }));
    expect(sizes.body, path).toBeLessThanOrEqual(sizes.view + 1);
  }
});
test('serves the resume, sitemap and a real 404', async ({ page, request }) => {
  await page.goto('/contact');
  await expect(page.getByRole('link', { name: 'Open email app' })).toHaveAttribute(
    'href',
    'mailto:jimmycabuy@hotmail.com',
  );
  const pdf = await request.get('/document/jimmy_cabuy_resume.pdf');
  expect(pdf.ok()).toBe(true);
  expect(pdf.headers()['content-type']).toContain('application/pdf');
  expect((await pdf.body()).subarray(0, 4).toString()).toBe('%PDF');
  expect(await (await request.get('/sitemap.xml')).text()).toContain('/projects/decathlon-c2c');
  expect((await page.goto('/projects/unknown-slug'))?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Page not found', exact: true })).toBeVisible();
});
test('passes the automated Axe checks on key pages', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const path of ['/', '/projects', '/projects/decathlon-expert-brands', '/gallery', '/contact']) {
    await page.goto(path);
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(
      result.violations.map((v) => ({ id: v.id, targets: v.nodes.map((n) => n.target) })),
      path,
    ).toEqual([]);
  }
});

test('moves pointer previews and respects reduced motion', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Touch devices use static covers.');
  await page.goto('/projects');
  const item = page.getByRole('link', { name: /thedailyjim/ });
  await item.hover();
  const preview = page.getByTestId('pointer-preview');
  await expect(preview).toBeVisible();
  const before = await preview.evaluate((e) => e.getBoundingClientRect().x);
  const box = await item.boundingBox();
  if (!box) throw new Error('The project row could not be found.');
  await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.48);
  await expect.poll(() => preview.evaluate((e) => e.getBoundingClientRect().x)).not.toBe(before);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.mouse.move(box.x + box.width * 0.42, box.y + box.height * 0.42);
  await expect(preview).toBeHidden();
});

test('aligns the case study layout and makes desktop captures readable on phones', async ({
  page,
  isMobile,
}) => {
  await page.goto('/projects/evidensy');
  const cover = page.getByTestId('case-cover');
  const shots = page.getByRole('region', { name: 'Desktop screenshots' });
  const a = await cover.boundingBox();
  const b = await shots.boundingBox();
  if (!a || !b) throw new Error('Missing cover or screenshot section');
  expect(Math.abs(a.x - b.x)).toBeLessThan(1);
  expect(Math.abs(a.width - b.width)).toBeLessThan(1);
  const pictures = shots.locator('figure');
  const image = await cover.getByRole('img').boundingBox();
  const animated = await pictures.nth(0).boundingBox();
  const first = await pictures.nth(1).boundingBox();
  const second = await pictures.nth(2).boundingBox();
  if (!image || !animated || !first || !second) throw new Error('Missing case study pictures');
  expect(image.width).toBeCloseTo(a.width, 0);
  expect(animated.width).toBeCloseTo(a.width, 0);
  if (isMobile) {
    expect(first.width).toBeCloseTo(a.width, 0);
    expect(second.y).toBeGreaterThan(first.y + first.height);
  } else {
    expect(second.x).toBeGreaterThan(first.x + first.width);
    expect(second.y).toBeCloseTo(first.y, 0);
  }
});

test('opens web links and the resume in new tabs without changing internal navigation', async ({
  page,
}) => {
  for (const path of ['/', '/about', '/contact', '/gallery', '/projects/decathlon-expert-brands']) {
    await page.goto(path);
    if (['/', '/about', '/contact'].includes(path)) {
      await expect(page.getByRole('main').getByRole('link', { name: /resume.*pdf/i })).toHaveAttribute(
        'target',
        '_blank',
      );
    }
    const links = page.locator('a[href^="https://"], a[href$=".pdf"]');
    expect(await links.count()).toBeGreaterThan(0);
    for (const link of await links.all()) {
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
    if (path === '/') {
      await expect(page.getByRole('link', { name: 'Explore work', exact: true })).not.toHaveAttribute(
        'target',
        '_blank',
      );
    }
  }
});
test('links to the current photography studio from the gallery and case study', async ({ page }) => {
  for (const [path, name] of [
    ['/gallery', 'thedailyjim studio'],
    ['/projects/thedailyjim', 'Visit the photography studio'],
  ] as const) {
    await page.goto(path);
    const link = page.getByRole('link', { name, exact: true });
    await expect(link).toHaveAttribute('href', 'https://thedailyjim.vercel.app/');
    await expect(link).toHaveAttribute('target', '_blank');
    if (path === '/projects/thedailyjim') {
      const cover = page.getByTestId('case-cover').getByRole('img', { name: /laptop and a phone/i });
      await expect(cover).toHaveAttribute('src', /tdj-studio-devices\.webp/);
      await expect
        .poll(() => cover.evaluate((img: HTMLImageElement) => img.naturalWidth))
        .toBeGreaterThan(0);
    }
  }
});
test('plays the Evidensy walkthrough inline and uses a still for reduced motion', async ({
  page,
  isMobile,
}) => {
  await page.goto('/projects/evidensy');
  const video = page.locator('video');
  await video.scrollIntoViewIfNeeded();
  await expect(video).toHaveJSProperty('autoplay', true);
  await expect(video).toHaveJSProperty('loop', true);
  await expect(video).toHaveJSProperty('controls', false);
  await expect(video).toHaveJSProperty('muted', true);
  await expect(video).toHaveJSProperty('playsInline', true);
  if (!isMobile) {
    await expect
      .poll(() => video.evaluate((v) => (v as HTMLVideoElement).currentTime))
      .toBeGreaterThan(0);
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(video).toHaveCount(0);
  await expect(page.getByRole('img', { name: 'Evidensy: desktop screenshot 1' })).toBeVisible();
});

test('hides native scrollbars without blocking document scrolling', async ({ page }) => {
  await page.goto('/gallery');
  await expect(page.getByRole('heading', { name: 'Photos', exact: true })).toBeVisible();

  const hidden = await page.evaluate(() => {
    const root = document.documentElement;
    return (
      getComputedStyle(root).getPropertyValue('scrollbar-width') === 'none' ||
      getComputedStyle(root, '::-webkit-scrollbar').display === 'none'
    );
  });
  expect(hidden).toBe(true);
  await page.keyboard.press('Space');
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
});

test('shows both Decathlon cover photos and their project tags', async ({ page }) => {
  for (const [label, asset, alt, names] of [
    [
      'Decathlon C2C',
      /decathlon-c2c\.webp/,
      'Bicycles, a surfboard and sports gear in a workshop',
      ['Decathlon Belgium', 'Marketplace'],
    ],
    [
      'Expert Brands',
      /expert-brands\.webp/,
      'A trail runner leaping between red rocks',
      ['KIPRUN', 'SIMOND', 'VAN RYSEL', 'SOLOGNAC'],
    ],
  ] as const) {
    await page.goto('/');
    const featured = page
      .getByRole('link', { name: new RegExp(`^${label}`) })
      .getByTestId('featured-cover');
    await expect(featured.locator('img')).toHaveAttribute('src', asset);
    for (const name of names) {
      await expect(featured.getByText(name, { exact: true })).toBeVisible();
    }
    await featured.click();
    const cover = page.getByTestId('case-cover');
    await expect(cover.getByRole('img', { name: alt })).toBeVisible();
    await expect(cover.getByRole('list', { name: 'Project tags' }).locator('li')).toHaveText([...names]);
  }
});
