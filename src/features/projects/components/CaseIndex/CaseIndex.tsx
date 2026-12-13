'use client';

import { useEffect, useRef, useState } from 'react';
import { IndexLabel } from '@/components/ui/IndexLabel/IndexLabel';
import styles from './CaseIndex.module.css';

type CaseIndexEntry = Readonly<{ id: string; label: string }>;

export function CaseIndex({ entries }: { entries: readonly CaseIndexEntry[] }) {
  const ref = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState(entries[0]?.id);

  useEffect(() => {
    const index = ref.current;
    const article = index?.closest('article');
    const sections = entries.flatMap(({ id }) => {
      const element = document.getElementById(id);
      return element ? [{ id, element }] : [];
    });
    if (!index || !article || !sections.length) return;

    let offset = 0;
    let observerRootHeight = 0;
    let observer: IntersectionObserver | undefined;
    const syncHash = () => {
      const match = entries.find(({ id }) => location.hash === `#${id}`);
      if (match) setCurrent(match.id);
    };

    function syncObserver() {
      if (!index || !article) return;
      const height = Math.round(index.getBoundingClientRect().height);
      article.style.setProperty('--case-index-height', `${height}px`);
      const anchorOffset = Number.parseFloat(
        getComputedStyle((sections[1] ?? sections[0])!.element).scrollMarginBlockStart,
      );
      const threshold = Math.min(
        window.innerHeight - 2,
        (Number.isFinite(anchorOffset) ? anchorOffset : height + 16) + 8,
      );
      if (observer && offset === threshold && observerRootHeight === window.innerHeight) return;
      offset = threshold;
      observerRootHeight = window.innerHeight;
      observer?.disconnect();
      if (!('IntersectionObserver' in window)) return;
      const stickyTop = Number.parseFloat(getComputedStyle(index).insetBlockStart);
      observer = new IntersectionObserver(
        (changes) => {
          const visible = changes.find((entry) => entry.isIntersecting);
          const id = visible && sections.find(({ element }) => element === visible.target)?.id;
          if (id) setCurrent(id);
          else if (index.getBoundingClientRect().top > stickyTop + 1) setCurrent(sections[0]?.id);
        },
        { rootMargin: `-${offset}px 0px -${window.innerHeight - offset - 2}px 0px` },
      );
      for (const { element } of sections) observer.observe(element);
    }

    const linkedSection = sections.find(({ id }) => location.hash === `#${id}`)?.element;
    const initialMargin = linkedSection
      ? Number.parseFloat(getComputedStyle(linkedSection).scrollMarginBlockStart)
      : 0;

    syncHash();
    syncObserver();

    if (linkedSection && window.matchMedia('(max-width: 44rem)').matches) {
      const currentMargin = Number.parseFloat(getComputedStyle(linkedSection).scrollMarginBlockStart);
      const usedFallback = Math.abs(linkedSection.getBoundingClientRect().top - initialMargin) < 2;
      if (usedFallback && Math.abs(currentMargin - initialMargin) >= 2) {
        linkedSection.scrollIntoView({ block: 'start', behavior: 'instant' });
      }
    }
    const resize = 'ResizeObserver' in window ? new ResizeObserver(syncObserver) : undefined;
    resize?.observe(index);
    window.addEventListener('resize', syncObserver, { passive: true });
    window.addEventListener('hashchange', syncHash);
    return () => {
      resize?.disconnect();
      observer?.disconnect();
      article.style.removeProperty('--case-index-height');
      window.removeEventListener('resize', syncObserver);
      window.removeEventListener('hashchange', syncHash);
    };
  }, [entries]);

  return (
    <nav ref={ref} className={styles.index} aria-label="On this page">
      <div className={`wrap ${styles.inner}`}>
        <span className={styles.label} aria-hidden="true">
          <IndexLabel>On this page</IndexLabel>
        </span>
        <ul className={styles.links}>
          {entries.map(({ id, label }) => (
            <li key={id}>
              <a href={`#${id}`} aria-current={current === id ? 'location' : undefined}>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
