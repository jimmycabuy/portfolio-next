import Link from 'next/link';
import type { Project } from '@/content/models';
import { Media } from './media';
import { PointerPreview } from './pointer-preview';

export function ProjectCover({ project, priority = false }: { project: Project; priority?: boolean }) {
  if (project.cover)
    return (
      <div className="project-cover">
        <Media
          image={project.cover}
          alt={project.cover.alt}
          sizes={priority ? '(max-width: 700px) 90vw, 75vw' : '(max-width: 700px) 90vw, 34vw'}
          className="fit-cover"
          priority={priority}
        />
      </div>
    );
  const field = project.media[0];
  const photo = field ? (
    <div className="cover-visual" aria-hidden>
      <Media image={field} alt="" sizes="(max-width: 700px) 36vw, 26vw" />
    </div>
  ) : null;
  if (project.visual === 'brands')
    return (
      <div
        className="project-cover word-cover brands-cover"
        role="img"
        aria-label="Editorial artwork: KIPRUN, SIMOND, VAN RYSEL and SOLOGNAC"
      >
        <div className="cover-top">
          <span>DECATHLON</span>
          <span>EXPERT BRANDS</span>
        </div>
        {photo}
        <div className="word-stack" aria-hidden>
          <span>KIPRUN</span>
          <span>SIMOND</span>
          <span>VAN RYSEL</span>
          <span>SOLOGNAC</span>
        </div>
        <div className="cover-bottom" aria-hidden>
          <span>Four specialist brands</span>
          <span className="cover-cross">+</span>
        </div>
      </div>
    );
  return (
    <div
      className="project-cover word-cover c2c-cover"
      role="img"
      aria-label="Editorial artwork: Decathlon peer-to-peer marketplace"
    >
      <div className="cover-top">
        <span>DECATHLON BELGIUM</span>
        <span>MARKETPLACE</span>
      </div>
      {photo}
      <div className="c2c-letter" aria-hidden>
        c<span>2</span>c<span className="point">.</span>
      </div>
      <div className="cover-bottom" aria-hidden>
        <span>Peer-to-peer resale</span>
        <span className="cover-cross">+</span>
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
      <ol className="work-list">
        {projects.map((p, i) => (
          <li key={p.slug}>
            <Link
              href={`/projects/${p.slug}`}
              className="work-row"
              data-preview={p.cover ? p.slug : undefined}
            >
              <span className="row-index" aria-hidden>
                {String(i + 1 + numberOffset).padStart(2, '0')}
              </span>
              <div className="row-title">
                <h3>{p.label}</h3>
                <span>{p.kind}</span>
              </div>
              {p.cover && (
                <div className="work-thumb" aria-hidden>
                  <Media image={p.cover} alt="" sizes="(max-width: 704px) 64px, 112px" />
                </div>
              )}
              <span className="row-year">{p.year}</span>
              <span className="row-plus" aria-hidden>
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
  const titleId = `feature-${project.slug}`;
  return (
    <Link className="feature" href={`/projects/${project.slug}`} aria-labelledby={titleId}>
      <ProjectCover project={project} />
      <div className="feature-info">
        <span className="row-index" aria-hidden>
          {String(index + 1).padStart(2, '0')}
        </span>
        <div>
          <h3 id={titleId}>{project.label}</h3>
          <p>{project.intro}</p>
        </div>
        <span className="row-plus" aria-hidden>
          +
        </span>
      </div>
    </Link>
  );
}

export function FeaturedProjects({ projects }: { projects: readonly Project[] }) {
  return (
    <ol className="featured-grid">
      {projects.map((p, i) => (
        <li key={p.slug}>
          <Feature project={p} index={i} />
        </li>
      ))}
    </ol>
  );
}
