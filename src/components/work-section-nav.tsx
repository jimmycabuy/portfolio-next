'use client';
import styles from './work-section-nav.module.css';
import { useEffect, useState } from 'react';
import { LayoutGroup, motion, useReducedMotion } from 'motion/react';
import { motionTokens } from '@/lib/motion';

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
    let independentTop = Infinity;
    let bottom = Infinity;
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const y = window.scrollY;
        setActive(y >= independentTop - 120 || y >= bottom - 4 ? 'independent' : 'selected');
      });
    };
    const measure = () => {
      const section = document.getElementById('independent');
      independentTop = section ? window.scrollY + section.getBoundingClientRect().top : Infinity;
      bottom = document.documentElement.scrollHeight - window.innerHeight;
      schedule();
    };
    const resize = new ResizeObserver(measure);
    resize.observe(document.body);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', measure);
    window.addEventListener('hashchange', schedule);
    measure();
    return () => {
      resize.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', measure);
      window.removeEventListener('hashchange', schedule);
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
                transition={
                  reduced ? { duration: 0 } : { type: 'spring', ...motionTokens.pointerSpring }
                }
              />
            )}
          </a>
        ))}
      </nav>
    </LayoutGroup>
  );
}
