'use client';
import styles from './navigation.module.css';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRef, useState } from 'react';
import { LayoutGroup, motion, useReducedMotion } from 'motion/react';
import type { Navigation } from '@/content/models';

export function BrandLink({ name, onNavigate }: { name: string; onNavigate?: () => void }) {
  return (
    <Link href="/" className={styles.brandLink} onNavigate={onNavigate}>
      <span className={styles.monogram} aria-hidden>
        <span>
          JC<span className="point">.</span>
        </span>
      </span>
      <span className={styles.mastheadCaption}>
        <strong>{name}</strong>
        <span>Front-end / UI</span>
      </span>
    </Link>
  );
}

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
export function MobileMenu({ items, brandName }: { items: readonly Navigation[]; brandName: string }) {
  const trigger = useRef<HTMLButtonElement>(null),
    dialog = useRef<HTMLDialogElement>(null),
    closeButton = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [pointerFocus, setPointerFocus] = useState(false);
  const path = usePathname();
  const reduced = useReducedMotion();
  const navigating = useRef(false);
  function close() {
    dialog.current?.close();
  }
  return (
    <div className={styles.mobileNav} onKeyDownCapture={() => setPointerFocus(false)}>
      <button
        type="button"
        className={styles.menuToggle}
        data-pointer-focus={pointerFocus || undefined}
        ref={trigger}
        aria-haspopup="dialog"
        aria-controls="mobile-menu"
        aria-expanded={open}
        onClick={(event) => {
          setPointerFocus(event.detail > 0);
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
        onClose={() => {
          setOpen(false);
          if (!navigating.current) trigger.current?.focus();
        }}
      >
        <div className="wrap">
          <h2 className="sr-only" id="menu-title">
            Navigation
          </h2>
          <div className={styles.masthead}>
            <BrandLink
              name={brandName}
              onNavigate={() => {
                navigating.current = path !== '/';
                close();
              }}
            />
            <button
              type="button"
              className={styles.menuToggle}
              data-pointer-focus={pointerFocus || undefined}
              onClick={(event) => {
                setPointerFocus(event.detail > 0);
                close();
              }}
              ref={closeButton}
            >
              Close <span aria-hidden>×</span>
            </button>
          </div>
          {open && (
            <motion.nav
              aria-label="Mobile navigation"
              className={styles.mobileDialogNav}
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
