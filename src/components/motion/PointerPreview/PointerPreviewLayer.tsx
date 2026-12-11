'use client';

import Image from 'next/image';
import { AnimatePresence, motion, useSpring } from 'motion/react';
import { useEffect, useRef, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { motionTokens } from '@/lib/motion';
import styles from './PointerPreview.module.css';

import type { PreviewInput, PreviewPicture } from './PointerPreview';

export default function PointerPreviewLayer({
  items,
  lastInputRef,
  listenerRef,
}: {
  items: Readonly<Record<string, PreviewPicture>>;
  lastInputRef: RefObject<PreviewInput>;
  listenerRef: RefObject<((input: PreviewInput) => void) | null>;
}) {
  const [active, setActive] = useState<string | null>(null);
  const activeKey = useRef<string | null>(null);
  const x = useSpring(0, motionTokens.pointerSpring);
  const y = useSpring(0, motionTokens.pointerSpring);

  useEffect(() => {
    function move(input: PreviewInput) {
      if (!input) {
        if (activeKey.current !== null) {
          activeKey.current = null;
          setActive(null);
        }
        return;
      }

      const { id, clientX, clientY } = input;
      const width = Math.min(window.innerWidth * 0.29, 340);
      const prefersLeft = clientX + width + 34 > window.innerWidth;
      const clamp = (value: number, max: number) => Math.max(12, Math.min(value, max));
      const nextX = clamp(
        prefersLeft ? clientX - width - 22 : clientX + 22,
        window.innerWidth - width - 12,
      );
      const nextY = clamp(clientY - 68, window.innerHeight - width * 0.64 - 44);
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

    listenerRef.current = move;
    move(lastInputRef.current);
    return () => {
      if (listenerRef.current === move) listenerRef.current = null;
    };
  }, [lastInputRef, listenerRef, x, y]);

  const media = active ? items[active] : undefined;
  return createPortal(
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
  );
}
