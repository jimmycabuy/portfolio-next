'use client';

import { lazy, Suspense, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { MediaImage } from '@/types/media.types';

const PreviewLayer = lazy(() => import('./PointerPreviewLayer'));
const previewCondition =
  '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

export type PreviewPicture = { image: MediaImage; label: string };
export type PreviewInput = { id: string; clientX: number; clientY: number } | null;

export function PointerPreview({
  items,
  children,
}: {
  items: Readonly<Record<string, PreviewPicture>>;
  children: ReactNode;
}) {
  const surface = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);

  const lastInputRef = useRef<PreviewInput>(null);
  const listenerRef = useRef<((input: PreviewInput) => void) | null>(null);

  useLayoutEffect(() => {
    const element = surface.current;
    if (!element) return;
    const condition = window.matchMedia(previewCondition);

    function publish(input: PreviewInput) {
      lastInputRef.current = input;
      listenerRef.current?.(input);
    }

    function reset() {
      publish(null);
    }

    function move(event: PointerEvent) {
      const target = event.target;
      const id =
        event.pointerType === 'mouse' && target instanceof Element
          ? target.closest<HTMLElement>('[data-preview]')?.dataset.preview
          : undefined;
      publish(
        id && Object.hasOwn(items, id) ? { id, clientX: event.clientX, clientY: event.clientY } : null,
      );
    }

    function focusOut(event: FocusEvent) {
      if (!(event.relatedTarget instanceof Node && element?.contains(event.relatedTarget))) reset();
    }

    function detach() {
      element?.removeEventListener('pointermove', move);
      element?.removeEventListener('pointerleave', reset);
      element?.removeEventListener('focusout', focusOut);
    }

    function sync() {
      setEnabled(condition.matches);
      if (condition.matches) {
        element?.addEventListener('pointermove', move, { passive: true });
        element?.addEventListener('pointerleave', reset);
        element?.addEventListener('focusout', focusOut);
      } else {
        detach();
        reset();
      }
    }

    sync();
    condition.addEventListener('change', sync);
    return () => {
      condition.removeEventListener('change', sync);
      detach();
    };
  }, [items]);

  return (
    <div ref={surface}>
      {children}
      {enabled && (
        <Suspense fallback={null}>
          <PreviewLayer items={items} lastInputRef={lastInputRef} listenerRef={listenerRef} />
        </Suspense>
      )}
    </div>
  );
}
