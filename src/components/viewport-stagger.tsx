'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { observeReveal } from '@/lib/reveal';

export function ViewportStagger({ className, children }: { className?: string; children: ReactNode }) {
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const element = list.current;
    if (!element) return;
    const cleanup = Array.from(element.children, (item) => observeReveal(item, 'data-entered'));
    return () => {
      for (const stop of cleanup) stop?.();
    };
  }, []);

  return (
    <ol className={className} ref={list}>
      {children}
    </ol>
  );
}
