import { Divider, PageIntro } from '@/components/editorial';
import { FeaturedProjects, WorkList } from '@/components/project-list';
import { WorkSectionNav } from '@/components/work-section-nav';
import { featured, independent } from '@/content/projects';
import { pageMetadata } from '@/lib/site';

export const metadata = pageMetadata(
  'Work',
  'Selected work and independent projects by Jimmy Cabuy.',
  '/projects',
);
export default function WorkPage() {
  return (
    <>
      <PageIntro
        index="01"
        label="Project index"
        title="Work"
        description="From Decathlon’s seller experience to independent projects: what I built and the role I played."
      />
      <WorkSectionNav />
      <section className="wrap section work-section" id="selected" aria-labelledby="selected-heading">
        <Divider index="A">Selected</Divider>
        <h2 className="sr-only" id="selected-heading">
          Selected projects
        </h2>
        <FeaturedProjects projects={featured} />
      </section>
      <section
        className="wrap section work-section"
        id="independent"
        aria-labelledby="independent-heading"
      >
        <Divider index="B">Independent projects</Divider>
        <h2 className="section-title" id="independent-heading">
          Independent
          <span className="point" aria-hidden>
            .
          </span>
        </h2>
        <WorkList projects={independent} numberOffset={featured.length} />
      </section>
    </>
  );
}
