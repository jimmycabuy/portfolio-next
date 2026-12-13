import { IndexLabel } from '@/components/ui/IndexLabel/IndexLabel';
import styles from './CaseSectionHeader.module.css';

type CaseSectionHeaderProps = Readonly<{
  id: string;
  index: string;
  title: string;
}>;

export function CaseSectionHeader({ id, index, title }: CaseSectionHeaderProps) {
  return (
    <div className={styles.rail} data-case-section-header>
      <h2 className={styles.title} id={id}>
        <IndexLabel index={index}>{title}</IndexLabel>
      </h2>
    </div>
  );
}
