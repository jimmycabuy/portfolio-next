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

const archive: readonly GalleryPhoto[] = generated.map((photo) => ({
  ...photo,
  country: photo.country === 'Portugual' ? 'Portugal' : photo.country,
  image: image(photo.image),
  thumbnail: image(photo.thumbnail),
  landscapeThumbnail: image(photo.landscapeThumbnail),
}));

const studioPhotos: readonly GalleryPhoto[] = studioSelection.map((photo) => {
  const full = image(photo.image);
  return { ...photo, image: full, thumbnail: full, landscapeThumbnail: full };
});

export const gallery: readonly GalleryPhoto[] = [...studioPhotos, ...archive];
export const galleryLead = gallery.find((photo) => photo.name === 'antelope') ?? gallery[0];
