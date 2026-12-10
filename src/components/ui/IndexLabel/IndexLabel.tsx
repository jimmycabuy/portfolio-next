import styles from '../Editorial.module.css';
import type { ReactNode } from 'react';

export function IndexLabel({ index, children }: { index?: string; children: ReactNode }) {
  return (
    <span className={styles.indexLabel}>
      {index && (
        <span className={styles.indexNumber} aria-hidden>
          {index}
        </span>
      )}
      {children}
    </span>
  );
}
