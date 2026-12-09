'use client';
import styles from './navigation.module.css';
import editorialStyles from './editorial.module.css';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRef, useState } from 'react';
import { LayoutGroup, motion, useReducedMotion } from 'motion/react';
import type { Navigation } from '@/content/models';

export function isSectionActive(path: string, href: string): boolean {
  return path === href || (href !== '/' && path.startsWith(href + '/'));
}
export function NavigationLinks({
  items,
  className,
}: {
  items: readonly Navigation[];
  className?: string;
}) {
  const current = usePathname();
  const reduced = useReducedMotion();
  return (
    <LayoutGroup id="primary-nav">
      <nav className={className} aria-label="Main navigation">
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
                  transition={{ type: 'spring', stiffness: 490, damping: 39 }}
                />
              )}
            </Link>
          );
        })}
      </nav>
    </LayoutGroup>
  );
}
export function MobileMenu({ items }: { items: readonly Navigation[] }) {
  const trigger = useRef<HTMLButtonElement>(null),
    dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const reduced = useReducedMotion();
  const navigating = useRef(false);
  function close() {
    dialog.current?.close();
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
        onClose={() => {
          setOpen(false);
          if (!navigating.current) trigger.current?.focus();
        }}
      >
        <div className={styles.mobileDialogInner}>
          <div className={styles.mobileDialogHead}>
            <span className={editorialStyles.indexLabel} id="menu-title">
              Navigation
            </span>
            <button type="button" className={styles.menuToggle} onClick={close}>
              Close <span aria-hidden>×</span>
            </button>
          </div>
          {open && (
            <motion.nav
              aria-label="Mobile navigation"
              initial={reduced ? false : 'hidden'}
              animate="shown"
              variants={{ hidden: {}, shown: { transition: { staggerChildren: reduced ? 0 : 0.045 } } }}
            >
              {items.map((item) => (
                <motion.div
                  key={item.href}
                  variants={{
                    hidden: { opacity: 0, y: 8 },
                    shown: { opacity: 1, y: 0, transition: { duration: 0.21 } },
                  }}
                >
                  <Link
                    href={item.href}
                    onClick={() => {
                      navigating.current = path !== item.href;
                      close();
                    }}
                    aria-current={
                      isSectionActive(path, item.href)
                        ? path === item.href || path === item.href + '/'
                          ? 'page'
                          : 'location'
                        : undefined
                    }
                  >
                    <small aria-hidden>{item.index}</small>
                    {item.label}
                  </Link>
                </motion.div>
              ))}
            </motion.nav>
          )}
        </div>
      </dialog>
    </div>
  );
}
