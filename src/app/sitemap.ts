import type { MetadataRoute } from 'next';
import { navigation } from '@/content/profile';
import { projects } from '@/content/projects';
import { origin } from '@/lib/site';
export const dynamic = 'force-static';
export default function sitemap(): MetadataRoute.Sitemap {
  return [...navigation.map((x) => x.href), ...projects.map((p) => `/projects/${p.slug}`)].map(
    (path) => ({ url: new URL(path, origin).href }),
  );
}
