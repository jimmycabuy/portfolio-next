import type { ReactNode } from 'react';
import styles from '@/components/editorial.module.css';

export default function Template({ children }: { children: ReactNode }) {
  return <div className={styles.routeEntry}>{children}</div>;
}
