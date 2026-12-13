import type { Locator, Page } from '@playwright/test';

export async function visiblePhoto(page: Page, index: number) {
  const button = page.getByTestId('photo-grid').getByRole('button').nth(index);
  const title = await button.locator('strong').innerText();
  const slug = (await button.getAttribute('data-photo-name'))!;
  return { button, title, slug };
}

export async function revealPhotoTile(page: Page, slug: string): Promise<Locator> {
  const tile = page.getByTestId('photo-grid').locator(`button[data-photo-name="${slug}"]`);
  const more = page.getByRole('button', { name: /Show more photos/i });
  while (!(await tile.count()) && (await more.isVisible())) await more.click();
  return tile;
}
