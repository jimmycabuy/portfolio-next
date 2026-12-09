'use client';

import { motion, useScroll } from 'motion/react';
import { useCallback, useRef } from 'react';
import styles from './case-progress.module.css';

export function CaseProgress() {
  const article = useRef<HTMLElement | null>(null);
  const connect = useCallback((element: HTMLDivElement | null) => {
    article.current = element?.closest('article') ?? null;
  }, []);
  const { scrollYProgress } = useScroll({ target: article, offset: ['start start', 'end end'] });

  return (
    <motion.div
      className={styles.progress}
      ref={connect}
      aria-hidden="true"
      data-testid="case-progress"
      style={{ scaleX: scrollYProgress }}
    />
  );
}
