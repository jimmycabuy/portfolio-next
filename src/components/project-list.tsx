import styles from './projects.module.css';
import Link from 'next/link';
import type { Project } from '@/content/models';
import { Media } from './media';
import { PointerPreview } from './pointer-preview';

export function ProjectCover({ project, priority = false }: { project: Project; priority?: boolean }) {
  if (project.cover)
    return (
      <div className={styles.projectCover}>
        <Media
          image={project.cover}
          alt={project.cover.alt}
          sizes={priority ? '(max-width: 700px) 90vw, 75vw' : '(max-width: 700px) 90vw, 34vw'}

          priority={priority}
        />
      </div>
    );
  const field = project.media[0];
  const photo = field ? (
    <div className={styles.coverVisual} aria-hidden>
      <Media image={field} alt="" sizes="(max-width: 700px) 36vw, 26vw" />
    </div>
  ) : null;
  if (project.visual === 'brands')
    return (
      <div
        className={`${styles.projectCover} ${styles.wordCover} ${styles.brandsCover}`}
        role="img"
        aria-label="Editorial artwork: KIPRUN, SIMOND, VAN RYSEL and SOLOGNAC"
      >
        <div className={styles.coverTop}>
          <span>DECATHLON</span>
          <span>EXPERT BRANDS</span>
        </div>
        {photo}
        <div className={styles.wordStack} aria-hidden>
          <span>KIPRUN</span>
          <span>SIMOND</span>
          <span>VAN RYSEL</span>
          <span>SOLOGNAC</span>
        </div>
        <div className={styles.coverBottom} aria-hidden>
          <span>Four specialist brands</span>
          <span className={styles.coverCross}>+</span>
        </div>
      </div>
    );
  return (
    <div
      className={`${styles.projectCover} ${styles.wordCover} ${styles.c2cCover}`}
      role="img"
      aria-label="Editorial artwork: Decathlon peer-to-peer marketplace"
    >
      <div className={styles.coverTop}>
        <span>DECATHLON BELGIUM</span>
        <span>MARKETPLACE</span>
      </div>
      {photo}
      <div className={styles.c2cLetter} aria-hidden>
        c<span>2</span>c<span className="point">.</span>
      </div>
      <div className={styles.coverBottom} aria-hidden>
        <span>Peer-to-peer resale</span>
        <span className={styles.coverCross}>+</span>
      </div>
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
      <ol className={styles.workList}>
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
              <span className={styles.rowPlus} aria-hidden>
                +
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </PointerPreview>
  );
}
function Feature({ project, index }: { project: Project; index: number }) {
  return (
    <Link className={styles.feature} href={`/projects/${project.slug}`}>
      <div aria-hidden="true" data-testid="featured-cover">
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
        <span className={styles.rowPlus} aria-hidden>
          +
        </span>
      </div>
    </Link>
  );
}

export function FeaturedProjects({ projects }: { projects: readonly Project[] }) {
  return (
    <ol className={styles.featuredGrid}>
      {projects.map((p, i) => (
        <li key={p.slug}>
          <Feature project={p} index={i} />
        </li>
      ))}
    </ol>
  );
}
