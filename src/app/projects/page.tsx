import editorialStyles from '@/components/editorial.module.css';
import styles from '@/components/work-section-nav.module.css';
import { EditorialReveal } from '@/components/editorial-motion';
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
    <div className={styles.workIndex}>
      <PageIntro
        index="01"
        label="Project index"
        title="Work"
        description="From Decathlon’s seller experience to independent projects: what I built and the role I played."
      />
      <WorkSectionNav />
      <section
        className={`wrap ${editorialStyles.section} ${styles.workSection}`}
        id="selected"
        aria-labelledby="selected-heading"
      >
        <Divider index="A">Selected</Divider>
        <EditorialReveal>
          <h2 className={editorialStyles.sectionTitle} id="selected-heading">
            Selected
            <span className="point" aria-hidden>
              .
            </span>
          </h2>
        </EditorialReveal>
        <FeaturedProjects projects={featured} />
      </section>
      <section
        className={`wrap ${editorialStyles.section} ${styles.workSection}`}
        id="independent"
        aria-labelledby="independent-heading"
      >
        <Divider index="B">Independent projects</Divider>
        <EditorialReveal>
          <h2 className={editorialStyles.sectionTitle} id="independent-heading">
            Independent
            <span className="point" aria-hidden>
              .
            </span>
          </h2>
        </EditorialReveal>
        <WorkList projects={independent} numberOffset={featured.length} />
      </section>
    </div>
  );
}
