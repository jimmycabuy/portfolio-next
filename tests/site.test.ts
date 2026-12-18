import { describe, expect, it } from 'vitest';
import { canonicalOrigin, pageMetadata } from '@/lib/site';

describe('portfolio metadata', () => {
  it('uses the verified production domain when not overridden', () => {
    expect(canonicalOrigin().href).toBe('https://jimmycabuy.vercel.app/');
  });

  it('normalizes an explicit domain and rejects non-web URLs', () => {
    expect(canonicalOrigin('https://www.jimmycabuy.com/?test').href).toBe('https://www.jimmycabuy.com/');
    expect(() => canonicalOrigin('mailto:jimmy@example.com')).toThrow();
  });

  it('uses the project cover in both share formats without changing the canonical path', () => {
    const meta = pageMetadata('Work', 'Projects and case studies', '/projects', {
      src: '/work.webp',
      width: 1200,
      height: 630,
      alt: 'Work project cover',
    });
    expect(meta.alternates?.canonical).toBe('/projects');
    expect(meta.openGraph).toMatchObject({
      url: '/projects',
      images: [{ url: '/work.webp', width: 1200, height: 630, alt: 'Work project cover' }],
    });
    expect(meta.twitter).toMatchObject({
      card: 'summary_large_image',
      images: [{ url: '/work.webp', alt: 'Work project cover' }],
    });
  });

  it('retains the default portfolio share artwork when no cover is provided', () => {
    const meta = pageMetadata('Work', 'Projects and case studies', '/projects');
    expect(meta.openGraph).toMatchObject({ images: ['/social.png'] });
    expect(meta.twitter).toBeUndefined();
  });
});
