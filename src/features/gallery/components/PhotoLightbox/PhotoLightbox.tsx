import Image from 'next/image';
import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type Ref,
} from 'react';
import { flushSync } from 'react-dom';
import type { GalleryPhoto } from '@/content/gallery';
import editorialStyles from '@/components/ui/Editorial.module.css';
import { CopyPhotoLink } from '../CopyPhotoLink/CopyPhotoLink';
import { photoHash, readPhotoHash } from '../../photoLink';
import { galleryIndex } from '../../galleryIndex';
import { prefersReducedMotion } from '../../prefersReducedMotion';
import { usePhotoSwipe } from '../../usePhotoSwipe';
import styles from './PhotoLightbox.module.css';

function isBackdrop(event: MouseEvent<HTMLDialogElement>) {
  if (event.target !== event.currentTarget) return false;
  const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
  return event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom;
}

type PhotoStatus = 'ready' | 'failed';

type ViewerSelection = Readonly<{
  index: number;
  direction: -1 | 0 | 1;
  displayed: number | null;
  status: ReadonlyMap<number, PhotoStatus>;
  warmAdjacent: boolean;
}>;

function photoWindow(index: number, displayed: number | null, total: number, warmAdjacent: boolean) {
  const frames = new Set([index]);
  if (displayed !== null) {
    frames.add(displayed);
    if (warmAdjacent) {
      frames.add(galleryIndex(displayed, total, -1));
      frames.add(galleryIndex(displayed, total, 1));
    }
  }
  return frames;
}

function showSelection(
  selection: ViewerSelection,
  index: number,
  direction: -1 | 0 | 1,
  status: ReadonlyMap<number, PhotoStatus>,
  total: number,
): ViewerSelection {
  const displayed = status.get(index) === 'ready' ? index : selection.displayed;
  const frames = photoWindow(index, displayed, total, selection.warmAdjacent);
  return {
    ...selection,
    index,
    direction,
    displayed,
    status: new Map([...status].filter(([i]) => frames.has(i))),
  };
}

export type PhotoLightboxHandle = Readonly<{
  open: (index: number, trigger: HTMLButtonElement | null) => void;
  close: () => void;
}>;

type PhotoLightboxProps = Readonly<{
  items: readonly GalleryPhoto[];
  ref: Ref<PhotoLightboxHandle>;
}>;

export function PhotoLightbox({ items, ref }: PhotoLightboxProps) {
  const [selection, setSelection] = useState<ViewerSelection | null>(null);
  const selected = selection?.index ?? null;
  const dialog = useRef<HTMLDialogElement>(null),
    returnTo = useRef<HTMLButtonElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const backdropStart = useRef<{ x: number; y: number } | null>(null);
  const item = selected !== null ? items[selected] : undefined;
  const frames = selection
    ? photoWindow(selection.index, selection.displayed, items.length, selection.warmAdjacent)
    : [];
  const open = useCallback(
    (index: number, trigger: HTMLButtonElement | null) => {
      const viewer = dialog.current;
      if (!viewer) return;
      if (viewer.open) {
        setSelection((current) =>
          current && current.index !== index
            ? showSelection(current, index, 0, current.status, items.length)
            : current,
        );
        return;
      }
      returnTo.current = trigger;
      delete viewer.dataset.closing;
      const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
      flushSync(() =>
        setSelection({
          index,
          direction: 0,
          displayed: null,
          status: new Map(),
          warmAdjacent: connection?.saveData !== true,
        }),
      );
      viewer.showModal();
    },
    [items.length],
  );

  const close = useCallback(() => {
    const viewer = dialog.current;
    if (!viewer?.open || viewer.dataset.closing) return;
    if (prefersReducedMotion()) {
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
  }, []);
  useImperativeHandle(ref, () => ({ open, close }), [open, close]);

  useEffect(() => {
    if (!item || readPhotoHash(window.location.hash) === null) return;
    const hash = photoHash(item.name);
    if (window.location.hash === hash) return;
    window.history.replaceState(window.history.state, '', hash);
  }, [item]);
  function step(direction: -1 | 1) {
    if (dialog.current?.dataset.closing) return;
    setSelection((current) =>
      current === null
        ? current
        : showSelection(
            current,
            galleryIndex(current.index, items.length, direction),
            direction,
            current.status,
            items.length,
          ),
    );
  }
  function settleFrame(index: number, status: PhotoStatus) {
    setSelection((current) => {
      if (
        !current ||
        current.status.get(index) === status ||
        !photoWindow(current.index, current.displayed, items.length, current.warmAdjacent).has(index)
      ) {
        return current;
      }
      return showSelection(
        current,
        current.index,
        current.direction,
        new Map(current.status).set(index, status),
        items.length,
      );
    });
  }
  function handleKey(e: KeyboardEvent<HTMLDialogElement>) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      step(e.key === 'ArrowRight' ? 1 : -1);
    }
  }
  const { pointerHandlers, resetPointer } = usePhotoSwipe(step);

  return (
    <dialog
      className={styles.lightbox}
      ref={dialog}
      onKeyDown={handleKey}
      onPointerDown={(event) => {
        backdropStart.current =
          event.isPrimary && event.button === 0 && isBackdrop(event)
            ? { x: event.clientX, y: event.clientY }
            : null;
      }}
      onPointerCancel={() => {
        backdropStart.current = null;
      }}
      onClick={(event) => {
        const start = backdropStart.current;
        backdropStart.current = null;
        if (
          start &&
          isBackdrop(event) &&
          Math.hypot(event.clientX - start.x, event.clientY - start.y) <= 10
        )
          close();
      }}
      aria-labelledby="lightbox-title"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClose={() => {
        if (dialog.current?.open) return;
        if (readPhotoHash(window.location.hash) !== null) {
          window.history.replaceState(
            window.history.state,
            '',
            window.location.pathname + window.location.search,
          );
        }
        backdropStart.current = null;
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
      <div
        className={styles.lightboxPhoto}
        data-testid="lightbox-photo"
        ref={stage}
        {...pointerHandlers}
      >
        {[...frames].map((index) => {
          const photo = items[index];
          if (!photo || !selection) return null;
          const active = selected === index;
          return (
            <Image
              {...photo.image}
              sizes="(max-width: 760px) 92vw, min(95vw, 75rem)"
              alt={active ? `${photo.place}, ${photo.country}. Photo by Jimmy Cabuy.` : ''}
              aria-hidden={!active || selection.status.get(index) === 'failed' || undefined}
              key={photo.name}
              data-active={active || undefined}
              data-displayed={selection.displayed === index || undefined}
              data-direction={active ? selection.direction : undefined}
              data-ready={selection.status.get(index) === 'ready' || undefined}
              loading="eager"
              fetchPriority={active ? 'high' : 'low'}
              draggable={false}
              onLoad={() => settleFrame(index, 'ready')}
              onError={() => settleFrame(index, 'failed')}
            />
          );
        })}
      </div>
      <div className={styles.lightboxControls}>
        <button type="button" className={editorialStyles.plainButton} onClick={() => step(-1)}>
          Previous
        </button>
        <p role="status">
          {item && selection && (
            <span className={styles.lightboxCaption} key={item.name}>
              <span className={styles.lightboxCounter}>
                {selection.index + 1} / {items.length}
              </span>{' '}
              ·{' '}
              {selection.status.get(selection.index) === 'failed'
                ? 'Photo unavailable'
                : selection.displayed === selected
                  ? item.country
                  : 'Loading photo'}
            </span>
          )}
        </p>
        <button type="button" className={editorialStyles.plainButton} onClick={() => step(1)}>
          Next
        </button>
      </div>
      {item && <CopyPhotoLink name={item.name} />}
    </dialog>
  );
}
