import generated from './gallery-assets.json';
import studioSelection from './studio-gallery-assets.json';
import type { MediaImage } from '@/types/media.types';
import type { InternalPath } from '@/types/navigation.types';

function image(item: { src: string; width: number; height: number }): MediaImage {
  if (!item.src.startsWith('/media/photos/')) throw new Error('Invalid gallery media path');
  return { ...item, src: item.src as InternalPath };
}

export type GalleryPhoto = Readonly<{
  name: string;
  place: string;
  country: string;
  image: MediaImage;
  thumbnail: MediaImage;
  landscapeThumbnail: MediaImage;
}>;

const studioByAnchor = Map.groupBy(studioSelection, (photo) => photo.after);

export const gallery: readonly GalleryPhoto[] = generated
  .flatMap((photo) => [photo, ...(studioByAnchor.get(photo.name) ?? [])])
  .map((photo) => ({
    name: photo.name,
    place: photo.place,
    country: photo.country === 'Portugual' ? 'Portugal' : photo.country,
    image: image(photo.image),
    thumbnail: image(photo.thumbnail),
    landscapeThumbnail: image(photo.landscapeThumbnail),
  }));

export const galleryLead = gallery.find((photo) => photo.name === 'antelope') ?? gallery[0];
