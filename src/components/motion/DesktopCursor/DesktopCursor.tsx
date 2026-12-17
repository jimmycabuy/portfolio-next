'use client';

import { useEffect, useRef } from 'react';
import styles from './DesktopCursor.module.css';

type Point = { x: number; y: number };

const supportQuery =
  '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)';
const rangeTarget = 'input[type="range"]:enabled';
const nativeTargets = `input:not(${rangeTarget}), textarea, select, [contenteditable]:not([contenteditable="false"]), iframe, video`;
const interactiveTargets = `a[href], button:enabled, [role="button"], summary, ${rangeTarget}`;
const settleDistance = 0.35;
const followTime = 58;

export function DesktopCursor() {
  const visual = useRef<HTMLDivElement>(null);
  const point = useRef<HTMLSpanElement>(null);
  const ring = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const layer = visual.current;
    const dotElement = point.current;
    const ringElement = ring.current;
    if (!layer || !dotElement || !ringElement) return;

    const root = document.documentElement;
    const support = window.matchMedia(supportQuery);
    let next: Point | null = null;
    let trail: Point | null = null;
    let frame: number | null = null;
    let lastFrame: number | null = null;
    let active = false;
    let interactive = false;
    let watching = false;
    let modal: Element | null = null;
    const supportsPopover = typeof layer.showPopover === 'function';
    const mutations = new MutationObserver((records) => {
      if (!records.some(({ target }) => target instanceof HTMLDialogElement)) return;
      placeLayer(document.querySelector('dialog:modal'));
      if (next) track(document.elementFromPoint(next.x, next.y), next);
    });

    function placeLayer(nextModal: Element | null) {
      if (modal === nextModal) return;
      modal = nextModal;
      if (!supportsPopover) return;
      if (layer!.hasAttribute('popover')) {
        layer!.hidePopover();
        layer!.removeAttribute('popover');
      }
      if (modal) {
        layer!.setAttribute('popover', 'manual');
        layer!.showPopover();
      }
    }

    function hide() {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = lastFrame = null;
      next = trail = null;
      if (active) {
        delete root.dataset.desktopCursor;
        active = false;
      }
    }

    function draw(time: number) {
      frame = null;
      if (!next || !trail) return;
      const elapsed = lastFrame === null ? 16 : Math.min(time - lastFrame, 50);
      const weight = 1 - Math.exp(-elapsed / followTime);
      lastFrame = time;

      dotElement!.style.transform = `translate3d(${next.x}px, ${next.y}px, 0)`;
      trail.x += (next.x - trail.x) * weight;
      trail.y += (next.y - trail.y) * weight;
      const settled = Math.hypot(next.x - trail.x, next.y - trail.y) <= settleDistance;
      if (settled) {
        trail.x = next.x;
        trail.y = next.y;
        lastFrame = null;
      }
      ringElement!.style.transform = `translate3d(${trail.x}px, ${trail.y}px, 0)`;

      if (!active) {
        root.dataset.desktopCursor = 'active';
        active = true;
      }
      if (!settled) frame = requestAnimationFrame(draw);
    }

    function track(target: Element | null, position: Point) {
      if ((!supportsPopover && modal) || !target || target.closest(nativeTargets)) {
        hide();
        return;
      }

      const overControl = !!target.closest(interactiveTargets);
      if (overControl !== interactive) {
        interactive = overControl;
        layer!.toggleAttribute('data-interactive', interactive);
      }
      next = position;
      trail ??= { ...next };
      if (frame === null) frame = requestAnimationFrame(draw);
    }

    function move(event: PointerEvent) {
      if (event.pointerType !== 'mouse') {
        hide();
        return;
      }

      const target = event.target instanceof Element ? event.target : null;
      placeLayer(target?.closest('dialog:modal') ?? null);
      track(target, { x: event.clientX, y: event.clientY });
    }

    function leave(event: PointerEvent) {
      if (event.relatedTarget === null) hide();
    }

    function stop() {
      if (!watching) return;
      watching = false;
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerout', leave);
      document.removeEventListener('pointercancel', hide);
      document.removeEventListener('keydown', hide);
      document.removeEventListener('visibilitychange', hide);
      window.removeEventListener('blur', hide);
      mutations.disconnect();
      placeLayer(null);
      hide();
    }

    function sync() {
      if (!support.matches) {
        stop();
        return;
      }
      if (watching) return;
      watching = true;
      mutations.observe(document.body, { subtree: true, attributeFilter: ['open'] });
      placeLayer(document.querySelector('dialog:modal'));
      document.addEventListener('pointermove', move, { passive: true });
      document.addEventListener('pointerout', leave, { passive: true });
      document.addEventListener('pointercancel', hide, { passive: true });
      document.addEventListener('keydown', hide);
      document.addEventListener('visibilitychange', hide);
      window.addEventListener('blur', hide);
    }

    sync();
    support.addEventListener('change', sync);
    return () => {
      stop();
      support.removeEventListener('change', sync);
    };
  }, []);

  return (
    <div className={styles.cursor} ref={visual} aria-hidden="true" data-testid="desktop-cursor">
      <span className={styles.point} ref={point} />
      <span className={styles.ring} ref={ring} />
    </div>
  );
}
