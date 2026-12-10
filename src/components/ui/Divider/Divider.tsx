import styles from '../Editorial.module.css';
import type { ReactNode } from 'react';
import { IndexLabel } from '../IndexLabel/IndexLabel';

export function Divider({
  index,
  children,
  aside,
}: {
  index: string;
  children: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <div className={styles.divider}>
      <IndexLabel index={index}>{children}</IndexLabel>
      {aside}
    </div>
  );
}
