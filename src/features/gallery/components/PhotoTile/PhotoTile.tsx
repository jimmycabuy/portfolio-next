import { getImageProps } from 'next/image';
import type { Ref } from 'react';
import type { GalleryPhoto } from '@/content/gallery';
import photoStyles from '@/features/gallery/GalleryPhoto.module.css';
import styles from './PhotoTile.module.css';

type PhotoTileProps = Readonly<{
  photo: GalleryPhoto;
  index: number;
  buttonRef: Ref<HTMLButtonElement>;
  onOpen: (index: number, trigger: HTMLButtonElement) => void;
}>;

export function revealThumbnail(image: HTMLImageElement) {
  if (image.dataset.inView && image.complete && image.naturalWidth > 0) image.dataset.ready = 'true';
}

export function PhotoTile({ photo, index, buttonRef, onOpen }: PhotoTileProps) {
  const mobile = getImageProps({ ...photo.thumbnail, alt: '', sizes: '47vw' }).props;
  const desktop = getImageProps({ ...photo.landscapeThumbnail, alt: '', sizes: '23vw' }).props;

  return (
    <li>
      <button
        className={styles.galleryButton}
        type="button"
        ref={buttonRef}
        onClick={(event) => onOpen(index, event.currentTarget)}
        aria-haspopup="dialog"
        data-photo-name={photo.name}
      >
        <picture className={styles.galleryTile}>
          <source media="(max-width: 700px)" srcSet={mobile.srcSet ?? mobile.src} sizes="47vw" />
          <img
            {...desktop}
            alt=""
            className={photoStyles.image}
            draggable={false}
            onLoad={(event) => revealThumbnail(event.currentTarget)}
          />
        </picture>
        <span className={styles.galleryLabel}>
          <strong>{photo.place}</strong>
          <span>{photo.country}</span>
          <span className={styles.galleryNumber}>{String(index + 1).padStart(2, '0')}</span>
        </span>
      </button>
    </li>
  );
}
