import editorialStyles from '@/components/ui/Editorial.module.css';
import styles from './page.module.css';
import { PageIntro } from '@/components/ui/PageIntro/PageIntro';
import { Divider } from '@/components/ui/Divider/Divider';
import { TextLink } from '@/components/ui/TextLink/TextLink';
import { EditorialReveal } from '@/components/motion/EditorialReveal/EditorialReveal';
import { Media } from '@/components/ui/Media/Media';
import { experience, profile } from '@/content/profile';
import { pageMetadata } from '@/lib/site';
export const metadata = pageMetadata(
  'About',
  'Jimmy Cabuy’s path from digital marketing to front-end development at Decathlon.',
  '/about',
);
export default function AboutPage() {
  return (
    <>
      <PageIntro
        index="02"
        label="Portrait / Background"
        title="About"
        description="I’m Jimmy, a Brussels-based front-end developer working where UI design and e-commerce meet."
      />
      <section
        className={`wrap ${editorialStyles.section} ${styles.aboutGrid}`}
        aria-label="Introduction"
      >
        <figure className={styles.aboutImage}>
          <Media
            image={profile.portrait}
            alt="Black-and-white studio portrait of Jimmy Cabuy"
            sizes="(max-width: 700px) 86vw, 36vw"
            priority
          />
          <figcaption className={editorialStyles.figureCaption}>
            <span>Jimmy Cabuy</span>
            <span>Brussels, BE</span>
          </figcaption>
        </figure>
        <div className={styles.aboutCopy}>
          <p className={styles.bioHighlight}>From marketing to code, with a camera never far away.</p>
          <p>
            After earning my bachelor’s degree in e-business at EPHEC, I worked in digital marketing. I
            retrained at La Capsule so I could move from communicating about products to building them.
          </p>
          <p>
            I’ve been a front-end developer at Decathlon Belgium since June 2023. I’ve worked on the
            second-hand marketplace and sport-specific storefronts, with a focus on the steps that help
            someone find a product or get it listed.
          </p>
          <p>Outside work, I run and shoot photographs, mostly on the street or while travelling.</p>
          <div className={editorialStyles.linkGroup}>
            <TextLink href={profile.cv}>View resume · PDF</TextLink>
            <TextLink href="/gallery">See my photography</TextLink>
          </div>
        </div>
      </section>
      <section className={`wrap ${editorialStyles.section}`} aria-labelledby="timeline-heading">
        <Divider index="01">Milestones</Divider>
        <EditorialReveal>
          <h2 className={editorialStyles.sectionTitle} id="timeline-heading">
            The path so far
            <span className="point" aria-hidden>
              .
            </span>
          </h2>
        </EditorialReveal>
        <ol className={styles.timeline}>
          {experience.map((e) => (
            <li key={e.id}>
              <time>{e.when}</time>
              <div>
                <h3>{e.role}</h3>
                <span className={styles.org}>{e.organization}</span>
                <p>{e.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
