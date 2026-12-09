'use client';
import styles from './work-section-nav.module.css';
import { useEffect, useState } from 'react';
import { LayoutGroup, motion, useReducedMotion } from 'motion/react';

const sections = [
  { id: 'selected', label: 'Selected' },
  { id: 'independent', label: 'Independent' },
] as const;
type Section = (typeof sections)[number]['id'];

export function WorkSectionNav() {
  const [active, setActive] = useState<Section>('selected');
  const reduced = useReducedMotion();
  useEffect(() => {
    let frame = 0;
    const read = () => {
      const next = sections.findLast(
        (part) => (document.getElementById(part.id)?.getBoundingClientRect().top ?? Infinity) <= 120,
      );
      const atEnd = document.documentElement.scrollHeight - window.scrollY - window.innerHeight < 4;
      setActive(atEnd ? 'independent' : (next?.id ?? 'selected'));
    };
    const measure = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        read();
      });
    };
    window.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    window.addEventListener('hashchange', measure);
    measure();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
      window.removeEventListener('hashchange', measure);
    };
  }, []);
  return (
    <LayoutGroup id="work-sections">
      <nav className={`wrap ${styles.workJump}`} aria-label="Work sections">
        <span className={styles.workJumpLabel} aria-hidden>
          Index
        </span>
        {sections.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            aria-current={active === s.id ? 'location' : undefined}
            onClick={() => setActive(s.id)}
          >
            {s.label}
            {active === s.id && (
              <motion.span
                aria-hidden
                className={styles.workMarker}
                layoutId={reduced ? undefined : 'work-location'}
                transition={{ type: 'spring', stiffness: 480, damping: 43 }}
              />
            )}
          </a>
        ))}
      </nav>
    </LayoutGroup>
  );
}
