import type { Metadata } from 'next';
import { profile } from '@/content/profile';
import type { InternalPath } from '@/types/navigation.types';
const liveOrigin = 'https://jimmycabuy.vercel.app';

export function canonicalOrigin(address = liveOrigin): URL {
  const url = new URL(address);
  if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) {
    throw new Error('NEXT_PUBLIC_SITE_URL must be an HTTP(S) site origin.');
  }
  return new URL(url.origin);
}

export const origin = canonicalOrigin(process.env.NEXT_PUBLIC_SITE_URL);
export const isPreview =
  process.env.STATIC_PREVIEW === '1' ||
  (Boolean(process.env.VERCEL_ENV) && process.env.VERCEL_ENV !== 'production');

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
