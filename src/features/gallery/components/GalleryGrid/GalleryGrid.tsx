'use client';
import { memo, useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import type { GalleryPhoto } from '@/content/gallery';
import { openPhotoHistoryEntry, readPhotoHash } from '../../photoLink';
import { prefersReducedMotion } from '../../prefersReducedMotion';
import { PhotoLightbox, type PhotoLightboxHandle } from '../PhotoLightbox/PhotoLightbox';
import { PhotoTile, revealThumbnail } from '../PhotoTile/PhotoTile';
import styles from './GalleryGrid.module.css';
import editorialStyles from '@/components/ui/Editorial.module.css';

const pageSize = 20;

const PhotoTiles = memo(function PhotoTiles({
  items,
  limit,
  open,
  tileRefs,
}: {
  items: readonly GalleryPhoto[];
  limit: number;
  open: (index: number, trigger: HTMLButtonElement) => void;
  tileRefs: RefObject<(HTMLButtonElement | null)[]>;
}) {
  const grid = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!(target instanceof HTMLImageElement)) continue;
        if (isIntersecting) {
          target.dataset.inView = 'true';
          revealThumbnail(target);
        } else delete target.dataset.inView;
      }
    });
    grid.current?.querySelectorAll<HTMLImageElement>('img:not([data-ready])').forEach((image) => {
      observer.observe(image);
    });
    return () => observer.disconnect();
  }, [limit, items]);

  return (
    <ul className={styles.galleryGrid} aria-label="Photographs" data-testid="photo-grid" ref={grid}>
      {items.slice(0, limit).map((photo, index) => (
        <PhotoTile
          key={photo.name}
          photo={photo}
          index={index}
          buttonRef={(element) => {
            tileRefs.current[index] = element;
          }}
          onOpen={open}
        />
      ))}
    </ul>
  );
});

type GalleryGridProps = Readonly<{ items: readonly GalleryPhoto[] }>;

export function GalleryGrid({ items }: GalleryGridProps) {
  const [limit, setLimit] = useState(pageSize);
  const viewer = useRef<PhotoLightboxHandle>(null);
  const more = useRef<HTMLButtonElement>(null);
  const tileRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const open = useCallback(
    (index: number, trigger: HTMLButtonElement) => {
      const photo = items[index];
      if (!photo || !viewer.current) return;
      openPhotoHistoryEntry(photo.name);
      viewer.current.open(index, trigger);
    },
    [items],
  );

  useEffect(() => {
    let frame = 0;
    function syncFromLocation(closeIfMissing: boolean) {
      cancelAnimationFrame(frame);
      const name = readPhotoHash(window.location.hash);
      const index = name === null ? -1 : items.findIndex((photo) => photo.name === name);
      frame = requestAnimationFrame(() => {
        if (index < 0) {
          if (closeIfMissing) viewer.current?.close();
          return;
        }
        viewer.current?.open(
          index,
          tileRefs.current[index] ?? more.current ?? tileRefs.current[0] ?? null,
        );
      });
    }
    const syncHashChange = () => syncFromLocation(true);
    syncFromLocation(false);
    window.addEventListener('hashchange', syncHashChange);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('hashchange', syncHashChange);
    };
  }, [items]);

  function showMore() {
    const first = limit;
    setLimit((prev) => Math.min(prev + pageSize, items.length));
    requestAnimationFrame(() => {
      const tile = tileRefs.current[first];
      if (tile) tile.focus();
      else more.current?.focus();
    });
  }
  return (
    <>
      <PhotoTiles items={items} limit={limit} open={open} tileRefs={tileRefs} />
      {limit < items.length && (
        <button
          type="button"
          className={`${editorialStyles.plainButton} ${styles.galleryMore}`}
          ref={more}
          onClick={showMore}
        >
          Show more photos ({Math.min(limit, items.length)}/{items.length})
        </button>
      )}
      <PhotoLightbox items={items} ref={viewer} />
    </>
  );
}
