'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLayoutEffect, useRef } from 'react';
import type { Navigation } from '@/types/navigation.types';
import { isSectionActive } from './navigationState';
import styles from './DesktopNavigation.module.css';

export function DesktopNavigation({ items }: { items: readonly Navigation[] }) {
  const current = usePathname();
  const nav = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const element = nav.current;
    if (!element || typeof window.matchMedia !== 'function') return;
    const desktop = window.matchMedia('(width > 44rem)');

    const positionMarker = () => {
      const link = desktop.matches ? element.querySelector<HTMLElement>('[aria-current]') : null;
      if (!link || link.offsetWidth === 0) {
        delete element.dataset.markerReady;
        return;
      }
      element.style.setProperty('--marker-x', `${link.offsetLeft}px`);
      element.style.setProperty('--marker-scale', String(link.offsetWidth / 100));
      element.dataset.markerReady = '';
    };

    const layout = 'ResizeObserver' in window ? new ResizeObserver(positionMarker) : null;
    const observeDesktop = () => {
      layout?.disconnect();
      if (layout && desktop.matches) {
        layout.observe(element);
        for (const link of element.querySelectorAll('a')) layout.observe(link);
      }
      positionMarker();
    };
    desktop.addEventListener('change', observeDesktop);
    observeDesktop();
    return () => {
      desktop.removeEventListener('change', observeDesktop);
      layout?.disconnect();
    };
  }, [current]);

  return (
    <nav ref={nav} className={styles.desktopNav} aria-label="Main navigation">
      {items.map((item) => {
        const active = isSectionActive(current, item.href);
        return (
          <Link
            className={styles.navLink}
            key={item.href}
            href={item.href}
            aria-current={
              active
                ? current === item.href || current === item.href + '/'
                  ? 'page'
                  : 'location'
                : undefined
            }
          >
            {item.label}
          </Link>
        );
      })}
      <span className={styles.navMarker} aria-hidden="true" data-testid="desktop-nav-marker" />
    </nav>
  );
}
