'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutGroup, motion, useReducedMotion } from 'motion/react';
import { motionTokens } from '@/lib/motion';
import type { Navigation } from '@/types/navigation.types';
import { isSectionActive } from './navigationState';
import styles from './DesktopNavigation.module.css';

export function DesktopNavigation({ items }: { items: readonly Navigation[] }) {
  const current = usePathname();
  const reduced = useReducedMotion();
  return (
    <LayoutGroup id="primary-nav">
      <nav className={styles.desktopNav} aria-label="Main navigation">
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
              {active && (
                <motion.span
                  aria-hidden
                  className={styles.navMarker}
                  layoutId={reduced ? undefined : 'current-section'}
                  transition={{ type: 'spring', ...motionTokens.pointerSpring }}
                />
              )}
            </Link>
          );
        })}
      </nav>
    </LayoutGroup>
  );
}
