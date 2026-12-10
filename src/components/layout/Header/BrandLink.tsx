import Link from 'next/link';
import type { ComponentProps } from 'react';
import styles from './BrandLink.module.css';

export type OnNavigate = NonNullable<ComponentProps<typeof Link>['onNavigate']>;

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
