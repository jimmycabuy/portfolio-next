'use client';
import styles from './navigation.module.css';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRef, useState, type CSSProperties } from 'react';
import { LayoutGroup, motion, useReducedMotion } from 'motion/react';
import type { Navigation } from '@/content/models';
import { motionTokens } from '@/lib/motion';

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
export function MobileMenu({ items, brandName }: { items: readonly Navigation[]; brandName: string }) {
  const trigger = useRef<HTMLButtonElement>(null),
    dialog = useRef<HTMLDialogElement>(null),
    closeButton = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const navigating = useRef(false);
  const closeAnimation = useRef<Animation | null>(null);
  function close() {
    const panel = dialog.current;
    if (!panel?.open) return;
    if (
      navigating.current ||
      typeof panel.animate !== 'function' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      closeAnimation.current?.cancel();
      closeAnimation.current = null;
      panel.close();
      return;
    }
    if (closeAnimation.current) return;
    const animation = panel.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: motionTokens.duration.fast * 1000,
      easing: `cubic-bezier(${motionTokens.ease.join(',')})`,
      fill: 'forwards',
    });
    closeAnimation.current = animation;
    animation.onfinish = () => {
      if (closeAnimation.current === animation) {
        closeAnimation.current = null;
        panel.close();
        animation.cancel();
      }
    };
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
            <button type="button" className={styles.menuToggle} onClick={close} ref={closeButton}>
              Close <span aria-hidden>×</span>
            </button>
          </div>
          <nav aria-label="Mobile navigation" className={styles.mobileDialogNav}>
            {items.map((item, index) => (
              <Link
                key={item.href}
                href={item.href}
                style={{ '--link-order': index } as CSSProperties}
                onNavigate={() => {
                  navigating.current = path.replace(/\/$/, '') !== item.href.replace(/\/$/, '');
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
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
        </div>
      </dialog>
    </div>
  );
}
