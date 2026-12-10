'use client';
import { useEffect, useRef, type ReactNode } from 'react';
import { observeReveal } from '@/lib/reveal';
import editorial from '@/components/ui/Editorial.module.css';

export function EditorialReveal({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (element) return observeReveal(element, 'data-revealed');
  }, []);

  return (
    <div ref={ref} className={className ? `${editorial.reveal} ${className}` : editorial.reveal}>
      {children}
    </div>
  );
}
