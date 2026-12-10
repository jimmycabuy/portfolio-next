import styles from './projects.module.css';
import Link from 'next/link';
import type { Project } from '@/types/project.types';
import { Media } from '@/components/ui/Media';
import { PointerPreview } from '@/components/motion/PointerPreview';
import { ViewportStagger } from '@/components/motion/ViewportStagger';

export function ProjectCover({ project, priority = false }: { project: Project; priority?: boolean }) {
  if (!project.cover) return null;

  return (
    <div className={styles.projectCover}>
      <Media
        image={project.cover}
        alt={project.cover.alt}
        sizes={priority ? '(max-width: 700px) 90vw, 75vw' : '(max-width: 700px) 90vw, 34vw'}
        priority={priority}
      />
      {project.coverTags && (
        <ul className={styles.coverTags} aria-label="Project tags">
          {project.coverTags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
export function WorkList({
  projects,
  numberOffset = 0,
}: {
  projects: readonly Project[];
  numberOffset?: number;
}) {
  const previews = Object.fromEntries(
    projects.flatMap((p) => (p.cover ? [[p.slug, { image: p.cover, label: p.label }]] : [])),
  );
  return (
    <PointerPreview items={previews}>
      <ViewportStagger className={styles.workList}>
        {projects.map((p, i) => (
          <li key={p.slug}>
            <Link
              href={`/projects/${p.slug}`}
              className={styles.workRow}
              data-preview={p.cover ? p.slug : undefined}
            >
              <span className={styles.rowIndex} aria-hidden>
                {String(i + 1 + numberOffset).padStart(2, '0')}
              </span>
              <div className={styles.rowTitle}>
                <h3>{p.label}</h3>
                <span>{p.kind}</span>
              </div>
              {p.cover && (
                <div className={styles.workThumb} aria-hidden>
                  <Media image={p.cover} alt="" sizes="(max-width: 704px) 64px, 112px" />
                </div>
              )}
              <span className={styles.rowYear}>{p.year}</span>
            </Link>
          </li>
        ))}
      </ViewportStagger>
    </PointerPreview>
  );
}
function Feature({ project, index }: { project: Project; index: number }) {
  return (
    <Link className={styles.feature} href={`/projects/${project.slug}`}>
      <div className={styles.featuredStage} aria-hidden="true" data-testid="featured-cover">
        <ProjectCover project={project} />
      </div>
      <div className={styles.featureInfo}>
        <span className={styles.rowIndex} aria-hidden>
          {String(index + 1).padStart(2, '0')}
        </span>
        <div>
          <h3>{project.label}</h3>
          <p>{project.intro}</p>
        </div>
      </div>
    </Link>
  );
}

export function FeaturedProjects({ projects }: { projects: readonly Project[] }) {
  return (
    <ViewportStagger className={styles.featuredGrid}>
      {projects.map((p, i) => (
        <li key={p.slug}>
          <Feature project={p} index={i} />
        </li>
      ))}
    </ViewportStagger>
  );
}
