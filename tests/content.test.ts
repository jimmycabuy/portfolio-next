// @vitest-environment node
import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  featured,
  getNextProject,
  getProject,
  independent,
  projects,
  workSection,
} from '@/content/projects';
import sources from '@/content/gallery-source.json';
import { gallery } from '@/content/gallery';
import { experience, navigation, profile } from '@/content/profile';
import { galleryIndex } from '@/features/gallery/galleryIndex';
const publicFile = (path: string) => existsSync(new URL('../public' + path, import.meta.url));
describe('portfolio content', () => {
  it('prioritizes selected work and orders independent projects chronologically', () => {
    expect(projects.map((p) => p.slug)).toEqual([
      'decathlon-c2c',
      'decathlon-expert-brands',
      'evidensy',
      'thedailyjim',
      'uwork',
      'jimpad',
    ]);
    expect(independent.map((p) => p.slug)).toEqual(['uwork', 'jimpad', 'thedailyjim']);
    expect(workSection(featured[0]!)).toBe('selected');
    expect(workSection(independent[0]!)).toBe('independent');
    expect(getProject('unknown')).toBeUndefined();
  });
  it('continues in Work index order without wrapping past the last project', () => {
    const ordered = [...featured, ...independent];
    expect(ordered.map(({ slug }) => getNextProject(slug)?.slug)).toEqual([
      'decathlon-expert-brands',
      'evidensy',
      'uwork',
      'jimpad',
      'thedailyjim',
      undefined,
    ]);
    expect(getNextProject('unknown')).toBeUndefined();
  });
  it('serves every case-study image and depicts the public Expert Brands sites with en-GB detail captures', () => {
    const project = getProject('decathlon-expert-brands');
    expect(project?.caseSections).toHaveLength(4);
    for (const chapter of project?.caseSections ?? []) {
      const media = project?.media.filter((item) => item.section === chapter.id);
      expect(media?.map((item) => item.kind)).toEqual(['desktop', 'desktop']);
      expect(chapter.links?.length).toBeGreaterThan(0);
      expect(chapter.links?.every((link) => new URL(link.href).pathname.startsWith('/en-GB/'))).toBe(
        true,
      );
      expect(media?.every((item) => item.caption && item.alt)).toBe(true);
    }
    expect(publicFile('/media/simond-public.webp')).toBe(false);
    for (const p of projects)
      for (const m of p.cover ? [p.cover, ...p.media] : p.media) {
        expect(publicFile(m.src), m.src).toBe(true);
        if (m.clip) expect(publicFile(m.clip)).toBe(true);
      }
    expect(featured[0]?.links[0]?.href).toBe('https://c2c.decathlon.be/');
    expect(featured[1]?.links).toHaveLength(4);
  });
  it('features both studio series without dropping archive photos or their crops', () => {
    const archiveNames = new Set(sources.map((photo) => photo.name));
    const featured = gallery.filter((photo) => !archiveNames.has(photo.name));
    const archive = gallery.filter((photo) => archiveNames.has(photo.name));
    expect(gallery).toHaveLength(110);
    expect(featured.filter((photo) => photo.country === 'Kenya')).toHaveLength(8);
    expect(featured.filter((photo) => photo.country === 'Bali, Indonesia')).toHaveLength(10);
    for (let start = 0; start < 100; start += 20) {
      const countries = gallery.slice(start, start + 20).map((photo) => photo.country);
      expect(countries).toContain('Kenya');
      expect(countries).toContain('Bali, Indonesia');
    }
    expect(archive.map((x) => x.name)).toEqual(sources.map((x) => x.name));
    expect(new Set(gallery.map((photo) => photo.name)).size).toBe(gallery.length);
    for (const x of gallery) {
      expect(new Set([x.image.src, x.thumbnail.src, x.landscapeThumbnail.src]).size).toBe(3);
      for (const m of [x.image, x.landscapeThumbnail, x.thumbnail])
        expect(publicFile(m.src), m.src).toBe(true);
      expect(x.landscapeThumbnail.width / x.landscapeThumbnail.height).toBeCloseTo(1.5, 2);
      expect(x.thumbnail.width / x.thumbnail.height).toBeCloseTo(0.8, 2);
    }
  });
  it('keeps the navigation and CV available', () => {
    expect(navigation.map((x) => x.href)).toEqual(['/', '/projects', '/about', '/gallery', '/contact']);
    expect(experience[0]?.when).toBe('June 2023 – Present');
    expect(publicFile(profile.cv)).toBe(true);
  });
  it('wraps photo navigation in either direction', () => {
    expect(galleryIndex(0, 92, -1)).toBe(91);
    expect(galleryIndex(91, 92, 1)).toBe(0);
    expect(galleryIndex(0, 0, 1)).toBe(0);
  });
});
