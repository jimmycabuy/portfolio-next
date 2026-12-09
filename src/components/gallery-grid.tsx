'use client';
import styles from './gallery-grid.module.css';
import editorialStyles from './editorial.module.css';
import Image, { getImageProps } from 'next/image';
import {
  memo,
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
} from 'react';
import { flushSync } from 'react-dom';
import type { GalleryPhoto } from '@/content/gallery';

const PAGE = 20;
const SWIPE_THRESHOLD = 48;
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function revealThumbnail(image: HTMLImageElement) {
  if (image.dataset.inView && image.complete && image.naturalWidth > 0) image.dataset.ready = 'true';
}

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
    if (reducedMotion() || !('IntersectionObserver' in window)) return;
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
              onClick={(event) => open(index, event.currentTarget)}
              aria-haspopup="dialog"
            >
              <picture className={styles.galleryTile}>
                <source media="(max-width: 700px)" srcSet={mobile.srcSet ?? mobile.src} sizes="47vw" />
                <img {...desktop} alt="" onLoad={(event) => revealThumbnail(event.currentTarget)} />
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
  );
});

export function galleryIndex(index: number, total: number, step: number) {
  if (total < 1) return 0;
  return (((index + step) % total) + total) % total;
}
export function GalleryGrid({ items }: { items: readonly GalleryPhoto[] }) {
  const [limit, setLimit] = useState(PAGE);
  const [selection, setSelection] = useState<{ index: number; direction: -1 | 0 | 1 } | null>(null);
  const selected = selection?.index ?? null;
  const dialog = useRef<HTMLDialogElement>(null),
    returnTo = useRef<HTMLButtonElement>(null);
  const pointer = useRef<{ id: number; x: number; y: number; reduced: boolean } | null>(null);
  const stage = useRef<HTMLPictureElement>(null);
  const dragFrame = useRef<number | null>(null);
  const dragOffset = useRef(0);
  const more = useRef<HTMLButtonElement>(null);
  const tileRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const item = selected !== null ? items[selected] : undefined;
  const alt = item ? `${item.place}, ${item.country}. Photo by Jimmy Cabuy.` : '';
  const open = useCallback((index: number, trigger: HTMLButtonElement) => {
    const viewer = dialog.current;
    if (!viewer || viewer.open) return;
    returnTo.current = trigger;
    delete viewer.dataset.closing;
    flushSync(() => setSelection({ index, direction: 0 }));
    viewer.showModal();
  }, []);
  function close() {
    const viewer = dialog.current;
    if (!viewer?.open || viewer.dataset.closing) return;
    if (reducedMotion()) {
      viewer.close();
      return;
    }
    viewer.dataset.closing = 'true';
    const animation = viewer
      .getAnimations()
      .find((pending) => pending.effect instanceof KeyframeEffect && pending.effect.target === viewer);
    const finish = () => {
      if (viewer.open && viewer.dataset.closing) viewer.close();
    };
    if (animation) void animation.finished.then(finish, finish);
    else finish();
  }
  function step(direction: -1 | 1) {
    if (dialog.current?.dataset.closing) return;
    setSelection((current) =>
      current === null
        ? current
        : { index: galleryIndex(current.index, items.length, direction), direction },
    );
  }
  function handleKey(e: KeyboardEvent<HTMLDialogElement>) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      step(e.key === 'ArrowRight' ? 1 : -1);
    }
  }
  function pointerStart(e: PointerEvent<HTMLPictureElement>) {
    if (e.pointerType === 'touch' && e.isPrimary && !pointer.current)
      pointer.current = { id: e.pointerId, x: e.clientX, y: e.clientY, reduced: reducedMotion() };
  }
  function pointerMove(e: PointerEvent<HTMLPictureElement>) {
    const start = pointer.current;
    if (!start || start.id !== e.pointerId || start.reduced) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) > Math.abs(dy) * 1.25) {
      dragOffset.current = Math.max(-30, Math.min(30, dx * 0.26));
      const target = e.currentTarget;
      if (dragFrame.current !== null) return;
      dragFrame.current = requestAnimationFrame(() => {
        dragFrame.current = null;
        target.dataset.dragging = 'true';
        target.style.setProperty('--swipe-x', `${dragOffset.current}px`);
      });
    }
  }
  function cancelDragFrame() {
    if (dragFrame.current !== null) cancelAnimationFrame(dragFrame.current);
    dragFrame.current = null;
  }
  useEffect(() => cancelDragFrame, []);
  function resetPointer(target: HTMLPictureElement | null) {
    cancelDragFrame();
    pointer.current = null;
    if (target) {
      delete target.dataset.dragging;
      target.style.removeProperty('--swipe-x');
    }
  }
  function pointerEnd(e: PointerEvent<HTMLPictureElement>) {
    const start = pointer.current;
    if (!start || start.id !== e.pointerId) return;
    resetPointer(e.currentTarget);
    const dx = e.clientX - start.x,
      dy = e.clientY - start.y;
    if (Math.abs(dx) > SWIPE_THRESHOLD && Math.abs(dx) > Math.abs(dy) * 1.25) step(dx < 0 ? 1 : -1);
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
      <dialog
        className={styles.lightbox}
        ref={dialog}
        onKeyDown={handleKey}
        aria-labelledby="lightbox-title"
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onClose={() => {
          if (dialog.current?.open) return;
          resetPointer(stage.current);
          setSelection(null);
          returnTo.current?.focus();
        }}
      >
        <div className={styles.lightboxHead}>
          <h2 id="lightbox-title">{item ? item.place : 'Photo viewer'}</h2>
          <button type="button" className={editorialStyles.plainButton} onClick={close}>
            Close
          </button>
        </div>
        <picture
          className={styles.lightboxPhoto}
          ref={stage}
          onPointerDown={pointerStart}
          onPointerMove={pointerMove}
          onPointerUp={pointerEnd}
          onPointerCancel={(event) => {
            if (pointer.current?.id === event.pointerId) resetPointer(event.currentTarget);
          }}
        >
          {item && (
            <Image
              {...item.image}
              sizes="(max-width: 760px) 92vw, min(95vw, 75rem)"
              alt={alt}
              key={item.name}
              data-direction={selection?.direction ?? 0}
              loading="eager"
              draggable={false}
              onLoad={(event) => {
                event.currentTarget.dataset.ready = 'true';
              }}
              onError={(event) => {
                event.currentTarget.dataset.ready = 'true';
              }}
            />
          )}
        </picture>
        <div className={styles.lightboxControls}>
          <button type="button" className={editorialStyles.plainButton} onClick={() => step(-1)}>
            Previous
          </button>
          <p role="status">
            {item && selected !== null && (
              <span className={styles.lightboxCaption} key={item.name}>
                <span className={styles.lightboxCounter}>
                  {selected + 1} / {items.length}
                </span>{' '}
                · {item.country}
              </span>
            )}
          </p>
          <button type="button" className={editorialStyles.plainButton} onClick={() => step(1)}>
            Next
          </button>
        </div>
      </dialog>
    </>
  );
}
