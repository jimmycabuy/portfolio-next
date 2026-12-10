'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Navigation } from '@/types/navigation.types';
import { BrandLink, type OnNavigate } from './BrandLink';
import { animateMenuExit } from './mobileMenuMotion';
import { isSectionActive } from './navigationState';
import mastheadStyles from './Header.module.css';
import styles from './MobileMenu.module.css';

export function MobileMenu({ items, brandName }: { items: readonly Navigation[]; brandName: string }) {
  const trigger = useRef<HTMLButtonElement>(null),
    dialog = useRef<HTMLDialogElement>(null),
    closeButton = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const navigating = useRef(false);
  const links = useRef<HTMLElement>(null);
  const closeAnimations = useRef<Animation[]>([]);

  function close() {
    const panel = dialog.current;
    if (!panel?.open || closeAnimations.current.length) return;
    if (
      typeof panel.animate !== 'function' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      panel.close();
      return;
    }

    const rows = Array.from(links.current?.querySelectorAll('a') ?? []).reverse();
    panel.dataset.closing = '';
    const { drift, wash } = animateMenuExit(panel, rows);
    closeAnimations.current = [...drift, wash];
    wash.onfinish = () => {
      if (!closeAnimations.current.includes(wash)) return;
      panel.close();
      closeAnimations.current.forEach((animation) => animation.cancel());
      closeAnimations.current = [];
      delete panel.dataset.closing;
    };
  }

  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 44rem)');
    const reset = () => {
      if (mobile.matches || !dialog.current?.open) return;
      closeAnimations.current.forEach((animation) => animation.cancel());
      closeAnimations.current = [];
      delete dialog.current.dataset.closing;
      dialog.current.close();
    };
    mobile.addEventListener('change', reset);
    return () => {
      closeAnimations.current.forEach((animation) => animation.cancel());
      mobile.removeEventListener('change', reset);
    };
  }, []);

  function go(event: Parameters<OnNavigate>[0], href: string) {
    if (closeAnimations.current.length) {
      event.preventDefault();
      return;
    }
    navigating.current = path.replace(/\/$/, '') !== href.replace(/\/$/, '');
    if (!navigating.current) event.preventDefault();
    close();
  }
  return (
    <div className={styles.mobileNav}>
      <button
        type="button"
        className={styles.menuToggle}
        ref={trigger}
        aria-haspopup="dialog"
        aria-controls="mobile-menu"
        aria-expanded={open}
        onClick={() => {
          navigating.current = false;
          dialog.current?.showModal();
          closeButton.current?.focus();
          setOpen(true);
        }}
      >
        Menu <span aria-hidden>+</span>
      </button>
      <dialog
        ref={dialog}
        className={styles.mobileDialog}
        id="mobile-menu"
        aria-labelledby="menu-title"
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onClose={() => {
          if (dialog.current?.open) return;
          setOpen(false);
          const destination = navigating.current ? document.getElementById('content') : trigger.current;
          destination?.focus({ preventScroll: true });
        }}
      >
        <div className="wrap">
          <h2 className="sr-only" id="menu-title">
            Navigation
          </h2>
          <div className={mastheadStyles.masthead}>
            <BrandLink name={brandName} onNavigate={(event) => go(event, '/')} />
            <button type="button" className={styles.menuToggle} onClick={close} ref={closeButton}>
              Close <span aria-hidden>×</span>
            </button>
          </div>
          <nav aria-label="Mobile navigation" className={styles.mobileDialogNav} ref={links}>
            {items.map((item, index) => (
              <Link
                key={item.href}
                href={item.href}
                style={{ '--link-order': index } as CSSProperties}
                onNavigate={(event) => go(event, item.href)}
                aria-current={
                  isSectionActive(path, item.href)
                    ? path === item.href || path === item.href + '/'
                      ? 'page'
                      : 'location'
                    : undefined
                }
              >
                <small aria-hidden>{item.index}</small>
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
        </div>
      </dialog>
    </div>
  );
}
