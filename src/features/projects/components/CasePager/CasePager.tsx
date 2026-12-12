import Link from 'next/link';
import { IndexLabel } from '@/components/ui/IndexLabel/IndexLabel';
import { TextLink } from '@/components/ui/TextLink/TextLink';
import { getNextProject, workSection } from '@/content/projects';
import type { Project } from '@/types/project.types';
import styles from './CasePager.module.css';

export function CasePager({ project }: { project: Project }) {
  const section = workSection(project);
  const next = getNextProject(project.slug);

  return (
    <nav className={`wrap ${styles.pager}`} aria-label="Case study navigation">
      <div className={styles.meta}>
        {next && <IndexLabel>Up next</IndexLabel>}
        <TextLink href={`/projects#${section}`}>Back to Work</TextLink>
      </div>
      {next && (
        <Link className={styles.next} href={`/projects/${next.slug}`} prefetch={false}>
          <div className={styles.copy}>
            <span className={styles.title}>
              <span className="sr-only">Next project: </span>
              {next.label}
            </span>
            <span className={styles.category}>{next.kind}</span>
          </div>
          <svg
            className={styles.arrow}
            width="48"
            height="48"
            viewBox="0 0 48 48"
            fill="none"
            aria-hidden="true"
          >
            <path d="M7 24h33M27 11l13 13-13 13" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </Link>
      )}
    </nav>
  );
}
