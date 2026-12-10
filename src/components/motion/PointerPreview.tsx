'use client';

import Image from 'next/image';
import { AnimatePresence, motion, useSpring } from 'motion/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { motionTokens } from '@/lib/motion';
import type { MediaImage } from '@/types/media.types';
import styles from './PointerPreview.module.css';

export type PreviewPicture = { image: MediaImage; label: string };
const previewCondition =
  '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

export function PointerPreview({
  items,
  children,
}: {
  items: Readonly<Record<string, PreviewPicture>>;
  children: ReactNode;
}) {
  const [active, setActive] = useState<string | null>(null);
  const activeKey = useRef<string | null>(null);
  const surface = useRef<HTMLDivElement>(null);
  const x = useSpring(0, motionTokens.pointerSpring);
  const y = useSpring(0, motionTokens.pointerSpring);

  useEffect(() => {
    const element = surface.current;
    if (!element) return;
    const condition = window.matchMedia(previewCondition);

    function reset() {
      if (activeKey.current === null) return;
      activeKey.current = null;
      setActive(null);
    }

    function move(event: PointerEvent) {
      if (event.pointerType !== 'mouse' || !(event.target instanceof Element)) {
        reset();
        return;
      }

      const id = event.target.closest<HTMLElement>('[data-preview]')?.dataset.preview;
      if (!id || !Object.hasOwn(items, id)) {
        reset();
        return;
      }

      const width = Math.min(window.innerWidth * 0.29, 340);
      const prefersLeft = event.clientX + width + 34 > window.innerWidth;
      const clamp = (value: number, max: number) => Math.max(12, Math.min(value, max));
      const nextX = clamp(
        prefersLeft ? event.clientX - width - 22 : event.clientX + 22,
        window.innerWidth - width - 12,
      );
      const nextY = clamp(event.clientY - 68, window.innerHeight - width * 0.64 - 44);
      if (activeKey.current === null) {
        x.jump(nextX);
        y.jump(nextY);
      } else {
        x.set(nextX);
        y.set(nextY);
      }

      if (activeKey.current !== id) {
        activeKey.current = id;
        setActive(id);
      }
    }

    function focusOut(event: FocusEvent) {
      if (event.relatedTarget instanceof Node && element?.contains(event.relatedTarget)) return;
      reset();
    }

    function detach() {
      element?.removeEventListener('pointermove', move);
      element?.removeEventListener('pointerleave', reset);
      element?.removeEventListener('focusout', focusOut);
    }

    function sync() {
      if (!condition.matches) {
        detach();
        reset();
        return;
      }
      element?.addEventListener('pointermove', move, { passive: true });
      element?.addEventListener('pointerleave', reset);
      element?.addEventListener('focusout', focusOut);
    }

    sync();
    condition.addEventListener('change', sync);
    return () => {
      condition.removeEventListener('change', sync);
      detach();
    };
  }, [items, x, y]);

  const media = active ? items[active] : undefined;
  return (
    <div ref={surface}>
      {children}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {active && media && (
              <motion.div
                className={styles.pointerPreview}
                data-testid="pointer-preview"
                aria-hidden="true"
                style={{ x, y }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: motionTokens.duration.fast, ease: motionTokens.ease }}
              >
                <div className={styles.previewStack}>
                  <AnimatePresence>
                    <motion.div
                      key={active}
                      className={styles.previewPlate}
                      initial={{ clipPath: 'inset(0 100% 0 0)', scale: 1.035 }}
                      animate={{ clipPath: 'inset(0 0% 0 0)', scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{
                        duration: motionTokens.duration.medium,
                        ease: motionTokens.ease,
                        opacity: { duration: motionTokens.duration.fast },
                      }}
                    >
                      <Image
                        src={media.image.src}
                        alt=""
                        width={media.image.width}
                        height={media.image.height}
                        sizes="340px"
                      />
                      <span>{media.label}</span>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
}
