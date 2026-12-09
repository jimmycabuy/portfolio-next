'use client';

import { useEffect, useRef, type ReactNode } from 'react';

export function ViewportStagger({ className, children }: { className?: string; children: ReactNode }) {
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const element = list.current;
    if (
      !element ||
      !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          target.setAttribute('data-entered', '');
          observer.unobserve(target);
        }
      },
      { threshold: 0.1 },
    );
    for (const item of element.children) observer.observe(item);
    return () => observer.disconnect();
  }, []);

  return (
    <ol className={className} ref={list}>
      {children}
    </ol>
  );
}
