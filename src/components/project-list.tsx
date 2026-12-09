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
          sizes="(max-width: 700px) 100vw, 65vw"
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
function Feature({ project, index, linked }: { project: Project; index: number; linked: boolean }) {
  const inner = (
    <>
      <ProjectCover project={project} />
      <div className="feature-info" data-preview={linked ? project.slug : undefined}>
        <span className="row-index" aria-hidden>
          {String(index + 1).padStart(2, '0')}
        </span>
        <div>
          <h3>{project.label}</h3>
          <p>{project.intro}</p>
        </div>
        {linked && (
          <span className="row-plus" aria-hidden>
            +
          </span>
        )}
      </div>
    </>
  );
  return linked ? (
    <Link className="feature" href={`/projects/${project.slug}`}>
      {inner}
    </Link>
  ) : (
    <article className="feature feature-static">{inner}</article>
  );
}
export function FeaturedProjects({
  projects,
  mode = 'index',
}: {
  projects: readonly Project[];
  mode?: 'index' | 'showcase';
}) {
  const linked = mode === 'index';
  const previews = Object.fromEntries(
    projects.flatMap((p) => {
      const image = p.cover ?? p.media[0];
      return image ? [[p.slug, { image, label: p.label }]] : [];
    }),
  );
  const grid = (
    <ol className="featured-grid">
      {projects.map((p, i) => (
        <li key={p.slug}>
          <Feature project={p} index={i} linked={linked} />
        </li>
      ))}
    </ol>
  );
  return linked ? <PointerPreview items={previews}>{grid}</PointerPreview> : grid;
}
