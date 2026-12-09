'use client';
import styles from './pointer-preview.module.css';
import Image from 'next/image';
import { useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { PreviewReveal } from './editorial-motion';
import type { MediaImage } from '@/content/models';

export type PreviewPicture = { image: MediaImage; label: string };
export function PointerPreview({
  items,
  children,
}: {
  items: Readonly<Record<string, PreviewPicture>>;
  children: ReactNode;
}) {
  const [active, setActive] = useState<{ id: string; x: number; y: number } | null>(null);
  const preview = useRef<HTMLDivElement>(null),
    activeKey = useRef<string | null>(null);
  function reset() {
    activeKey.current = null;
    setActive(null);
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    if (
      e.pointerType !== 'mouse' ||
      !window.matchMedia(
        '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
      ).matches
    ) {
      if (activeKey.current) reset();
      return;
    }
    if (!(e.target instanceof Element)) return;
    const target = e.target.closest<HTMLElement>('[data-preview]');
    const id = target?.dataset.preview;
    if (!id || !Object.hasOwn(items, id)) {
      if (activeKey.current) reset();
      return;
    }
    const w = Math.min(window.innerWidth * 0.29, 340),
      left = e.clientX + w + 26 > window.innerWidth;
    const x = left ? e.clientX - w - 24 : e.clientX + 22;
    const y = Math.max(14, Math.min(e.clientY - 72, window.innerHeight - w * 0.68 - 24));
    if (preview.current) preview.current.style.transform = `translate3d(${x}px,${y}px,0)`;
    if (activeKey.current !== id) {
      activeKey.current = id;
      setActive({ id, x, y });
    }
  }
  const media = active ? items[active.id] : undefined;
  return (
    <div
      onPointerMove={move}
      onPointerLeave={reset}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) reset();
      }}
    >
      {children}
      {active && media && (
        <div
          className={styles.pointerPreview}
          data-testid="pointer-preview"
          ref={preview}
          aria-hidden="true"
          style={{ transform: `translate3d(${active.x}px,${active.y}px,0)` }}
        >
          <PreviewReveal key={active.id}>
            <Image
              src={media.image.src}
              alt=""
              width={media.image.width}
              height={media.image.height}
              sizes="340px"
            />
            <span>{media.label}</span>
          </PreviewReveal>
        </div>
      )}
    </div>
  );
}
