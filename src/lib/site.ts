import type { Metadata } from 'next';
import { profile } from '@/content/profile';
import type { InternalPath } from '@/content/models';
export const origin = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.jimmycabuy.com');
export function pageMetadata(
  title: string,
  description: string,
  path: InternalPath,
  images?: string[],
): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: `${title} — ${profile.name}`,
      description,
      url: path,
      siteName: profile.name,
      type: 'website',
      locale: 'en_GB',
      images: images ?? ['/social.png'],
    },
  };
}
