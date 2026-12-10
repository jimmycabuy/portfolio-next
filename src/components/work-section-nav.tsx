'use client';
import styles from './work-section-nav.module.css';
import Link from 'next/link';
import { useEffect, useState } from 'react';

const sections = [
  { id: 'selected', label: 'Selected' },
  { id: 'independent', label: 'Independent' },
] as const;
type Section = (typeof sections)[number]['id'];

export function WorkSectionNav() {
  const [active, setActive] = useState<Section>('selected');
  useEffect(() => {
    let frame = 0;
    let independentStart = Infinity;
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const y = window.scrollY;
        setActive(y >= independentStart ? 'independent' : 'selected');
      });
    };
    const measure = () => {
      const section = document.getElementById('independent');
      if (section) {
        const offset = parseFloat(getComputedStyle(section).scrollMarginTop);
        independentStart = window.scrollY + section.getBoundingClientRect().top - offset - 1;
      }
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
    <nav className={`wrap ${styles.workJump}`} aria-label="Work sections">
      <span className={styles.workJumpLabel} aria-hidden>
        Index
      </span>
      {sections.map((s) => (
        <Link
          key={s.id}
          href={`/projects#${s.id}`}
          aria-current={active === s.id ? 'location' : undefined}
          onClick={() => setActive(s.id)}
        >
          {s.label}
        </Link>
      ))}
    </nav>
  );
}
