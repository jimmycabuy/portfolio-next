import styles from '../Editorial.module.css';
import type { ReactNode } from 'react';
import { IndexLabel } from '../IndexLabel/IndexLabel';

export function Divider({
  index,
  children,
  aside,
  className,
}: {
  index: string;
  children: ReactNode;
  aside?: ReactNode;
  className?: string;
}) {
  return (
    <div className={className ? `${styles.divider} ${className}` : styles.divider}>
      <IndexLabel index={index}>{children}</IndexLabel>
      {aside}
    </div>
  );
}
