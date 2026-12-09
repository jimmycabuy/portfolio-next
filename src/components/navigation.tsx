'use client';
import styles from './navigation.module.css';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type ComponentProps, type CSSProperties } from 'react';
import { LayoutGroup, motion, useReducedMotion } from 'motion/react';
import type { Navigation } from '@/content/models';
import { motionTokens } from '@/lib/motion';

type OnNavigate = NonNullable<ComponentProps<typeof Link>['onNavigate']>;

export function BrandLink({ name, onNavigate }: { name: string; onNavigate?: OnNavigate }) {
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

    const labels = Array.from(links.current?.querySelectorAll('a > span') ?? []).reverse();
    const starts = labels.map((label) => {
      const { opacity, transform } = getComputedStyle(label);
      return { label, frame: { opacity, transform } };
    });
    panel.dataset.closing = '';
    const fast = motionTokens.duration.fast * 1000;
    const total = motionTokens.duration.medium * 1000;
    const stagger = (motionTokens.stagger * 1000) / 2;
    const easing = `cubic-bezier(${motionTokens.ease.join(',')})`;
    const drift = starts.map(({ label, frame }, index) =>
      label.animate([frame, { opacity: 0, transform: 'translateY(-0.2em)' }], {
        duration: fast,
        delay: Math.min(index * stagger, total - fast),
        easing,
        fill: 'both',
      }),
    );
    const wash = panel.animate([{ opacity: 1 }, { opacity: 1, offset: 0.56, easing }, { opacity: 0 }], {
      duration: total,
      fill: 'forwards',
    });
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
          <div className={styles.masthead}>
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
