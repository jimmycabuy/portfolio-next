import styles from '@/components/editorial.module.css';
import { PageIntro, TextLink } from '@/components/editorial';
export default function NotFound() {
  return (
    <>
      <PageIntro
        index="404"
        label="Out of frame"
        title="Page not found"
        description="This page may have moved."
      />
      <div className={`wrap ${styles.section}`}>
        <TextLink href="/">Back to home</TextLink>
      </div>
    </>
  );
}
