'use client';

import { useEffect, useRef } from 'react';
import styles from './CaseProgress.module.css';

export function CaseProgress() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = ref.current;
    const article = bar?.closest('article');
    if (!bar || !article) return;

    let start = 0;
    let distance = 1;
    let frame: number | undefined;

    function update() {
      if (frame !== undefined) return;
      frame = requestAnimationFrame(() => {
        frame = undefined;
        const progress = Math.max(0, Math.min(1, (window.scrollY - start) / distance));
        bar?.style.setProperty('transform', `scaleX(${progress})`);
      });
    }

    function measure() {
      const bounds = article?.getBoundingClientRect();
      if (!bounds) return;
      start = bounds.top + window.scrollY;
      distance = Math.max(1, bounds.height - window.innerHeight);
      update();
    }

    const observer = 'ResizeObserver' in window ? new ResizeObserver(measure) : undefined;
    observer?.observe(article);
    window.addEventListener('resize', measure, { passive: true });
    window.addEventListener('scroll', update, { passive: true });
    measure();

    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', update);
    };
  }, []);

  return (
    <div className={styles.track} aria-hidden="true" data-testid="case-progress-track">
      <div className={styles.progress} ref={ref} data-testid="case-progress" />
    </div>
  );
}
