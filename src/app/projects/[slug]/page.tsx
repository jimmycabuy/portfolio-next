import { notFound } from 'next/navigation';
import { Divider, PageIntro, TextLink } from '@/components/editorial';
import { WorkBreadcrumb } from '@/components/breadcrumb';
import { Media } from '@/components/media';
import { ProjectCover } from '@/components/project-list';
import { getProject, projects, workSection } from '@/content/projects';
import type { ProjectMedia } from '@/content/models';
import { pageMetadata } from '@/lib/site';

type Params = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}
export async function generateMetadata({ params }: Params) {
  const p = getProject((await params).slug);
  if (!p) notFound();
  return pageMetadata(p.title, p.intro, `/projects/${p.slug}`, p.cover ? [p.cover.src] : undefined);
}
function Screens({
  items,
  title,
  mobile = false,
}: {
  items: readonly ProjectMedia[];
  title: string;
  mobile?: boolean;
}) {
  if (!items.length) return null;
  return (
    <section className="wrap section" aria-label={title}>
      <Divider index={mobile ? '03' : '02'}>{title}</Divider>
      <div className={'case-media-grid' + (mobile ? ' mobile-screens' : '')}>
        {items.map((item) => (
          <figure className="case-shot" key={item.src}>
            <Media
              image={item}
              alt={item.alt}
              sizes={mobile ? '(max-width: 700px) 48vw, 22vw' : '(max-width: 700px) 48vw, 45vw'}
            />
            {item.animation && (
              <figcaption className="figure-caption">
                <a className="text-link" href={item.animation}>
                  Watch the original animation (GIF)
                </a>
              </figcaption>
            )}
          </figure>
        ))}
      </div>
    </section>
  );
}
export default async function ProjectPage({ params }: Params) {
  const p = getProject((await params).slug);
  if (!p) notFound();
  const section = workSection(p);
  return (
    <>
      <WorkBreadcrumb title={p.label} section={section} />
      <div className="case-heading">
        <PageIntro index="01" label="Case study" title={p.title} description={p.intro} />
      </div>
      <figure className="wrap case-hero">
        <ProjectCover project={p} priority />
      </figure>
      <section className="wrap section" aria-labelledby="case-context">
        <Divider index="01">Overview</Divider>
        <div className="case-grid">
          <dl className="case-facts">
            <div>
              <dt>Category</dt>
              <dd>{p.kind}</dd>
            </div>
            {p.year && (
              <div>
                <dt>Year</dt>
                <dd>{p.year}</dd>
              </div>
            )}
            {p.team && (
              <div>
                <dt>Team</dt>
                <dd>{p.team}</dd>
              </div>
            )}
            {p.stack.length > 0 && (
              <div>
                <dt>Stack</dt>
                <dd>{p.stack.join(' / ')}</dd>
              </div>
            )}
          </dl>
          <div className="case-copy">
            <div>
              <h2 id="case-context">Context</h2>
              <p>{p.context}</p>
            </div>
            <div>
              <h3>My role</h3>
              <p>{p.role}</p>
            </div>
            <div>
              <h3>Contribution</h3>
              <p>{p.contribution}</p>
              {p.links.length > 0 && (
                <div className="case-links">
                  {p.links.map((link) => (
                    <TextLink href={link.href} key={link.href}>
                      {link.label}
                    </TextLink>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
      <Screens title="Desktop screenshots" items={p.media.filter((x) => x.kind === 'desktop')} />
      <Screens title="Mobile screenshots" items={p.media.filter((x) => x.kind === 'mobile')} mobile />
      <nav className="wrap case-pager section" aria-label="Back to work">
        <TextLink href={`/projects#${section}`}>Back to Work</TextLink>
      </nav>
    </>
  );
}
