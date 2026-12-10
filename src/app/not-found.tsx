import styles from '@/components/ui/Editorial.module.css';
import { PageIntro } from '@/components/ui/PageIntro/PageIntro';
import { TextLink } from '@/components/ui/TextLink/TextLink';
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
