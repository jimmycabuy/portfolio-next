import type { Metadata } from 'next';
import { profile } from '@/content/profile';
import type { MediaImage } from '@/types/media.types';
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

type SocialImage = MediaImage & Readonly<{ alt: string }>;

export function pageMetadata(
  title: string,
  description: string,
  path: InternalPath,
  image?: SocialImage,
): Metadata {
  const cardImage = image
    ? { url: image.src, width: image.width, height: image.height, alt: image.alt }
    : undefined;
  const socialTitle = `${title} — ${profile.name}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: socialTitle,
      description,
      url: path,
      siteName: profile.name,
      type: 'website',
      locale: 'en_GB',
      images: cardImage ? [cardImage] : ['/social.png'],
    },
    ...(cardImage && {
      twitter: {
        card: 'summary_large_image',
        title: socialTitle,
        description,
        images: [{ url: cardImage.url, alt: cardImage.alt }],
      },
    }),
  };
}
