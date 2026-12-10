import editorialStyles from '@/components/ui/Editorial.module.css';
import styles from '@/features/projects/components/WorkSectionNav/WorkSectionNav.module.css';
import { EditorialReveal } from '@/components/motion/EditorialReveal/EditorialReveal';
import { Divider } from '@/components/ui/Divider/Divider';
import { PageIntro } from '@/components/ui/PageIntro/PageIntro';
import { FeaturedProjects, WorkList } from '@/features/projects/components/ProjectList/ProjectList';
import { WorkSectionNav } from '@/features/projects/components/WorkSectionNav/WorkSectionNav';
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
