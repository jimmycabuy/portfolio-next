import { useEffect, useRef, type PointerEvent } from 'react';
import { prefersReducedMotion } from './prefersReducedMotion';

const swipeThreshold = 48;

export function usePhotoSwipe(step: (direction: -1 | 1) => void) {
  const pointer = useRef<{ id: number; x: number; y: number; reduced: boolean } | null>(null);
  const dragFrame = useRef<number | null>(null);
  const dragOffset = useRef(0);

  function pointerStart(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType === 'touch' && e.isPrimary && !pointer.current)
      pointer.current = { id: e.pointerId, x: e.clientX, y: e.clientY, reduced: prefersReducedMotion() };
  }
  function pointerMove(e: PointerEvent<HTMLDivElement>) {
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
  function resetPointer(target: HTMLDivElement | null) {
    cancelDragFrame();
    pointer.current = null;
    if (target) {
      delete target.dataset.dragging;
      target.style.removeProperty('--swipe-x');
    }
  }
  function pointerEnd(e: PointerEvent<HTMLDivElement>) {
    const start = pointer.current;
    if (!start || start.id !== e.pointerId) return;
    resetPointer(e.currentTarget);
    const dx = e.clientX - start.x,
      dy = e.clientY - start.y;
    if (Math.abs(dx) > swipeThreshold && Math.abs(dx) > Math.abs(dy) * 1.25) step(dx < 0 ? 1 : -1);
  }

  return {
    resetPointer,
    pointerHandlers: {
      onPointerDown: pointerStart,
      onPointerMove: pointerMove,
      onPointerUp: pointerEnd,
      onPointerCancel(event: PointerEvent<HTMLDivElement>) {
        if (pointer.current?.id === event.pointerId) resetPointer(event.currentTarget);
      },
    },
  };
}
