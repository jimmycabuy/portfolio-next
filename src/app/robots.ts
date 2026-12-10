import type { MetadataRoute } from 'next';
import { isPreview, origin } from '@/lib/site';
export const dynamic = 'force-static';
export default function robots(): MetadataRoute.Robots {
  return isPreview
    ? { rules: { userAgent: '*', disallow: '/' } }
    : { rules: { userAgent: '*', allow: '/' }, sitemap: new URL('/sitemap.xml', origin).href };
}
