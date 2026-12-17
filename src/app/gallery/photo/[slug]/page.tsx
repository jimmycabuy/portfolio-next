import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { TextLink } from '@/components/ui/TextLink/TextLink';
import { gallery } from '@/content/gallery';
import { profile } from '@/content/profile';
import { photoGalleryPath, photoSharePath } from '@/features/gallery/photoLink';
import { isPreview, pageMetadata } from '@/lib/site';
import photoStyles from '@/features/gallery/GalleryPhoto.module.css';
import styles from './page.module.css';

type PhotoPageProps = Readonly<{ params: Promise<{ slug: string }> }>;

async function getPhoto(params: PhotoPageProps['params']) {
  const { slug } = await params;
  const photo = gallery.find(({ name }) => name === slug);
  if (!photo) notFound();
  return photo;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return gallery.map(({ name }) => ({ slug: name }));
}

export async function generateMetadata({ params }: PhotoPageProps): Promise<Metadata> {
  const photo = await getPhoto(params);
  const title = photo.place;
  const description = `${photo.country} · Photography by ${profile.name}.`;
  const alt = `${title}, ${photo.country}`;
  const preview = photo.image.width >= photo.image.height ? photo.landscapeThumbnail : photo.thumbnail;
  const base = pageMetadata(title, description, photoSharePath(photo.name));
  return {
    ...base,
    openGraph: {
      ...base.openGraph,
      images: [{ url: preview.src, width: preview.width, height: preview.height, alt }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [{ url: preview.src, alt }],
    },
    robots: { index: false, follow: !isPreview },
  };
}

export default async function PhotoPage({ params }: PhotoPageProps) {
  const { name, place, country, image } = await getPhoto(params);
  const portrait = image.height > image.width;
  return (
    <article className={`wrap ${styles.photo}`}>
      <header className={styles.heading}>
        <p className={styles.country}>{country}</p>
        <h1 className={styles.title}>{place}</h1>
      </header>
      <Image
        className={`${photoStyles.image} ${styles.image}${portrait ? ` ${styles.portrait}` : ''}`}
        draggable={false}
        src={image.src}
        alt={`${place}, ${country}. Photo by ${profile.name}.`}
        width={image.width}
        height={image.height}
        sizes={
          portrait
            ? '(max-width: 44rem) 100vw, (max-width: 84rem) calc(25vw + 33rem), 54rem'
            : '(max-width: 44rem) 100vw, (max-width: 1150px) 90vw, 1040px'
        }
        loading="eager"
      />
      <TextLink className={styles.galleryLink} href={photoGalleryPath(name)}>
        View in gallery
      </TextLink>
    </article>
  );
}
