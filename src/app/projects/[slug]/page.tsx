import styles from '@/features/projects/styles/CaseStudy.module.css';
import editorialStyles from '@/components/ui/Editorial.module.css';
import { notFound } from 'next/navigation';
import { Divider } from '@/components/ui/Divider/Divider';
import { PageIntro } from '@/components/ui/PageIntro/PageIntro';
import { TextLink } from '@/components/ui/TextLink/TextLink';
import caseStyles from './case-study.module.css';
import { CaseProgress } from '@/features/projects/components/CaseProgress/CaseProgress';
import { EditorialReveal } from '@/components/motion/EditorialReveal/EditorialReveal';
import { WorkBreadcrumb } from '@/features/projects/components/WorkBreadcrumb/WorkBreadcrumb';
import { Media } from '@/components/ui/Media/Media';
import { ProjectAnimation } from '@/features/projects/components/ProjectAnimation/ProjectAnimation';
import { ProjectCover } from '@/features/projects/components/ProjectCover/ProjectCover';
import { getProject, projects, workSection } from '@/content/projects';
import type { CaseSection, ProjectMedia } from '@/types/project.types';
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
  index,
  mobile = false,
}: {
  items: readonly ProjectMedia[];
  title: string;
  index: string;
  mobile?: boolean;
}) {
  if (!items.length) return null;
  return (
    <section className={`wrap ${styles.caseSection}`} aria-labelledby={`shots-${index}`}>
      <Divider index={index}>{title}</Divider>
      <h2 className="sr-only" id={`shots-${index}`}>
        {title}
      </h2>
      <div className={mobile ? `${styles.caseMediaGrid} ${styles.mobileScreens}` : styles.caseMediaGrid}>
        {items.map((item) => (
          <figure
            className={item.clip ? `${styles.caseShot} ${styles.animatedShot}` : styles.caseShot}
            key={item.src}
          >
            {item.clip ? (
              <ProjectAnimation image={item} />
            ) : (
              <Media
                image={item}
                alt={item.alt}
                sizes={mobile ? '(max-width: 700px) 44vw, 24vw' : '(max-width: 700px) 90vw, 42vw'}
              />
            )}
          </figure>
        ))}
      </div>
    </section>
  );
}
function CaseChapter({
  chapter,
  items,
  index,
}: {
  chapter: CaseSection;
  items: readonly ProjectMedia[];
  index: string;
}) {
  const titleId = `chapter-${chapter.id}`;

  return (
    <section className={`wrap ${styles.caseSection}`} aria-labelledby={titleId}>
      <div className={caseStyles.chapterRule} aria-hidden="true">
        {index}
      </div>
      <EditorialReveal className={caseStyles.heading}>
        <h2 id={titleId}>{chapter.title}</h2>
        <p>{chapter.description}</p>
      </EditorialReveal>
      <div className={caseStyles.pair}>
        {items.map((item) => (
          <figure className={item.kind === 'mobile' ? caseStyles.phone : undefined} key={item.src}>
            <EditorialReveal className={caseStyles.imageFrame}>
              <Media
                image={item}
                alt={item.alt}
                sizes={
                  item.kind === 'mobile'
                    ? '(max-width: 700px) min(74vw, 320px), 20vw'
                    : '(max-width: 700px) 90vw, 65vw'
                }
              />
            </EditorialReveal>
            {item.caption && <figcaption>{item.caption}</figcaption>}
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
    <article className={styles.caseStudy}>
      <CaseProgress />
      <WorkBreadcrumb title={p.label} section={section} />
      <div className={styles.caseHeading}>
        <PageIntro index="01" label="Case study" title={p.title} description={p.intro} />
      </div>
      <div className={`wrap ${styles.caseHero} ${caseStyles.coverEntrance}`} data-testid="case-cover">
        <ProjectCover project={p} priority className={styles.caseCover} />
      </div>
      <section className={`wrap ${styles.caseSection}`} aria-labelledby="case-context">
        <Divider index="01">Overview</Divider>
        <div className={styles.caseGrid}>
          <dl className={styles.caseFacts}>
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
          <div className={styles.caseCopy}>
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
                <div className={editorialStyles.linkGroup}>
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
      {p.caseSections ? (
        p.caseSections.map((chapter, i) => (
          <CaseChapter
            chapter={chapter}
            items={p.media.filter((item) => item.section === chapter.id)}
            index={String(i + 2).padStart(2, '0')}
            key={chapter.id}
          />
        ))
      ) : (
        <>
          <Screens
            title="Desktop screenshots"
            index="02"
            items={p.media.filter((x) => x.kind === 'desktop')}
          />
          <Screens
            title="Mobile screenshots"
            index="03"
            items={p.media.filter((x) => x.kind === 'mobile')}
            mobile
          />
          <Screens
            title="App screens"
            index="02"
            items={p.media.filter((x) => x.kind === 'app')}
            mobile
          />
        </>
      )}

      <nav className={`wrap ${styles.casePager} ${styles.caseSection}`} aria-label="Back to work">
        <TextLink href={`/projects#${section}`}>Back to Work</TextLink>
      </nav>
    </article>
  );
}
