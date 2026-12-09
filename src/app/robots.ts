import type { MetadataRoute } from 'next';
import { origin } from '@/lib/site';
export const dynamic = 'force-static';
export default function robots(): MetadataRoute.Robots {
  return process.env.STATIC_PREVIEW === '1'
    ? { rules: { userAgent: '*', disallow: '/' } }
    : { rules: { userAgent: '*', allow: '/' }, sitemap: new URL('/sitemap.xml', origin).href };
}
