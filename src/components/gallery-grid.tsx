'use client';
import styles from './gallery-grid.module.css';
import editorialStyles from './editorial.module.css';
import { getImageProps } from 'next/image';
import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import type { GalleryPhoto } from '@/content/gallery';

const PAGE = 20;
export function galleryIndex(index: number, total: number, step: number) {
  if (total < 1) return 0;
  return (((index + step) % total) + total) % total;
}
export function GalleryGrid({ items }: { items: readonly GalleryPhoto[] }) {
  const [limit, setLimit] = useState(PAGE);
  const [selected, setSelected] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null),
    returnTo = useRef<HTMLButtonElement>(null);
  const pointer = useRef<{ id: number; x: number; y: number } | null>(null);
  const more = useRef<HTMLButtonElement>(null);
  const tileRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const item = selected !== null ? items[selected] : undefined;
  const alt = item ? `${item.place}, ${item.country}. Photo by Jimmy Cabuy.` : '';
  function open(index: number, trigger: HTMLButtonElement) {
    returnTo.current = trigger;
    setSelected(index);
    dialog.current?.showModal();
  }
  function step(delta: number) {
    setSelected((current) => (current === null ? current : galleryIndex(current, items.length, delta)));
  }
  function handleKey(e: KeyboardEvent<HTMLDialogElement>) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      step(e.key === 'ArrowRight' ? 1 : -1);
    }
  }
  function pointerStart(e: PointerEvent<HTMLPictureElement>) {
    if (e.pointerType === 'touch') pointer.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
  }
  function pointerEnd(e: PointerEvent<HTMLPictureElement>) {
    const start = pointer.current;
    pointer.current = null;
    if (!start || start.id !== e.pointerId) return;
    const dx = e.clientX - start.x,
      dy = e.clientY - start.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.25) step(dx < 0 ? 1 : -1);
  }
  function showMore() {
    const first = limit;
    setLimit((prev) => Math.min(prev + PAGE, items.length));
    requestAnimationFrame(() => {
      const tile = tileRefs.current[first];
      if (tile) tile.focus();
      else more.current?.focus();
    });
  }
  const fullImage = item
    ? getImageProps({ ...item.image, alt, sizes: '(max-width: 760px) 92vw, 74vw' }).props
    : null;
  return (
    <>
      <ul className={styles.galleryGrid} aria-label="Photographs" data-testid="photo-grid">
        {items.slice(0, limit).map((photo, index) => {
          const mobile = getImageProps({ ...photo.thumbnail, alt: '', sizes: '47vw' }).props;
          const desktop = getImageProps({ ...photo.landscapeThumbnail, alt: '', sizes: '23vw' }).props;
          return (
            <li key={photo.name}>
              <button
                className={styles.galleryButton}
                type="button"
                ref={(element) => {
                  tileRefs.current[index] = element;
                }}
                onClick={(e) => open(index, e.currentTarget)}
                aria-haspopup="dialog"
              >
                <picture className={styles.galleryTile}>
                  <source media="(max-width: 700px)" srcSet={mobile.srcSet ?? mobile.src} sizes="47vw" />
                  <img {...desktop} alt="" />
                </picture>
                <span className={styles.galleryLabel}>
                  <strong>{photo.place}</strong>
                  <span>{photo.country}</span>
                  <span className={styles.galleryNumber}>{String(index + 1).padStart(2, '0')}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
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
      <dialog
        className={styles.lightbox}
        ref={dialog}
        onKeyDown={handleKey}
        aria-labelledby="lightbox-title"
        onClose={() => {
          setSelected(null);
          returnTo.current?.focus();
        }}
      >
        <div className={styles.lightboxHead}>
          <h2 id="lightbox-title">{item ? item.place : 'Photo viewer'}</h2>
          <button
            type="button"
            className={editorialStyles.plainButton}
            onClick={() => dialog.current?.close()}
          >
            Close
          </button>
        </div>
        {item && fullImage && (
          <picture
            className={styles.lightboxPhoto}
            onPointerDown={pointerStart}
            onPointerUp={pointerEnd}
            onPointerCancel={() => {
              pointer.current = null;
            }}
          >
            <img {...fullImage} alt={alt} key={item.name} loading="eager" />
          </picture>
        )}
        <div className={styles.lightboxControls}>
          <button type="button" className={editorialStyles.plainButton} onClick={() => step(-1)}>
            Previous
          </button>
          <p role="status">
            {item && selected !== null ? `${selected + 1} / ${items.length} · ${item.country}` : ''}
          </p>
          <button type="button" className={editorialStyles.plainButton} onClick={() => step(1)}>
            Next
          </button>
        </div>
      </dialog>
    </>
  );
}
