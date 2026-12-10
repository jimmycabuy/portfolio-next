import styles from './WorkBreadcrumb.module.css';
import Link from 'next/link';
export function WorkBreadcrumb({ title, section }: { title: string; section: string }) {
  return (
    <nav className={`${styles.breadcrumb} wrap`} aria-label="Breadcrumb">
      <ol>
        <li>
          <Link href="/projects">Work</Link>
        </li>
        <li>
          <Link href={`/projects#${section}`}>
            {section === 'selected' ? 'Selected' : 'Independent'}
          </Link>
        </li>
        <li aria-current="page">{title}</li>
      </ol>
    </nav>
  );
}
