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

  it('gives each page a canonical path, matching Open Graph URL and image', () => {
    const meta = pageMetadata('Work', 'Projects and case studies', '/projects', ['/work.webp']);
    expect(meta.alternates?.canonical).toBe('/projects');
    expect(meta.openGraph).toMatchObject({ url: '/projects', images: ['/work.webp'] });
  });
});
