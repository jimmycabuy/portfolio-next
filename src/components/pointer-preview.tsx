'use client';

import Image from 'next/image';
import { AnimatePresence, motion, useSpring } from 'motion/react';
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { motionTokens } from '@/lib/motion';
import type { MediaImage } from '@/content/models';
import styles from './pointer-preview.module.css';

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
  const enabled = useRef(false);
  const x = useSpring(0, motionTokens.pointerSpring);
  const y = useSpring(0, motionTokens.pointerSpring);

  function reset() {
    if (activeKey.current === null) return;
    activeKey.current = null;
    setActive(null);
  }

  useEffect(() => {
    const condition = window.matchMedia(previewCondition);
    const onChange = () => {
      enabled.current = condition.matches;
      if (!condition.matches) reset();
    };
    enabled.current = condition.matches;
    condition.addEventListener('change', onChange);
    return () => condition.removeEventListener('change', onChange);
  }, []);

  function move(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse' || !enabled.current || !(event.target instanceof Element)) {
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

  const media = active ? items[active] : undefined;
  return (
    <div
      onPointerMove={move}
      onPointerLeave={reset}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) reset();
      }}
    >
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
