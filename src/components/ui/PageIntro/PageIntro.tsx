import styles from '../Editorial.module.css';
import { IndexLabel } from '../IndexLabel/IndexLabel';

export function PageIntro({
  index,
  label,
  title,
  description,
}: {
  index: string;
  label: string;
  title: string;
  description: string;
}) {
  return (
    <section className={`${styles.pageIntro} wrap`}>
      <IndexLabel index={index}>{label}</IndexLabel>
      <div className={styles.pageIntroGrid}>
        <h1 className={`${styles.pageTitle} ${styles.introMotion}`}>
          {title}
          <span className="point" aria-hidden>
            .
          </span>
        </h1>
        <p>{description}</p>
      </div>
    </section>
  );
}
