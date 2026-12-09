import styles from './home.module.css';
import editorialStyles from '@/components/editorial.module.css';
import Link from 'next/link';
import { Divider, IndexLabel, TextLink } from '@/components/editorial';
import { HeroWord } from '@/components/editorial-motion';
import { Media } from '@/components/media';
import { FeaturedProjects } from '@/components/project-list';
import { PointerPreview, type PreviewPicture } from '@/components/pointer-preview';
import { galleryLead } from '@/content/gallery';
import { featured } from '@/content/projects';
import { profile } from '@/content/profile';

export default function Home() {
  const preview: Record<string, PreviewPicture> = galleryLead
    ? { photo: { image: galleryLead.image, label: galleryLead.place } }
    : {};
  return (
    <>
      <section className="wrap" aria-labelledby="hero-title">
        <div className={styles.heroMeta}>
          <IndexLabel>Developer portfolio</IndexLabel>
          <span>
            Brussels, BE{' '}
            <span className={styles.locator} aria-hidden>
              +
            </span>
          </span>
        </div>
        <div className={styles.heroGrid}>
          <div className={styles.heroCopy}>
            <h1 id="hero-title" className={styles.heroName}>
              <HeroWord>Jimmy</HeroWord>
              <HeroWord delay={0.06}>
                Cabuy
                <span className="point" aria-hidden>
                  .
                </span>
              </HeroWord>
            </h1>
            <p className={styles.heroRole}>Front-end Developer</p>
            <p className={styles.heroNote}>
              Front-end engineering with an eye for design. I build interfaces I’d want to use myself.
            </p>
            <div className={styles.heroActions}>
              <Link href="/projects" className={styles.solidLink}>
                Explore work
              </Link>
              <TextLink href={profile.cv}>Résumé · PDF</TextLink>
            </div>
          </div>
          <figure className={`${styles.heroPortrait} ${editorialStyles.introMotion}`}>
            <div className={styles.portraitMat}>
              <Media
                image={profile.portrait}
                alt="Black-and-white studio portrait of Jimmy Cabuy"
                sizes="(max-width: 700px) 48vw, 28vw"
                priority
              />
            </div>
            <figcaption>
              <span>J. Cabuy</span>
              <span>Portrait / 01</span>
            </figcaption>
          </figure>
        </div>
      </section>
      <section className={`wrap ${editorialStyles.section}`} aria-labelledby="work-heading">
        <Divider index="01" aside={<TextLink href="/projects">All projects</TextLink>}>
          Portfolio
        </Divider>
        <h2 className={editorialStyles.sectionTitle} id="work-heading">
          Selected work
          <span className="point" aria-hidden>
            .
          </span>
        </h2>
        <FeaturedProjects projects={featured} />
      </section>
      <section
        className={`wrap ${editorialStyles.section} ${styles.sideStory}`}
        aria-labelledby="about-heading"
      >
        <Divider index="02">Away from the keyboard</Divider>
        <PointerPreview items={preview}>
          <div className={styles.sidebarGrid}>
            <h2 className={editorialStyles.sectionTitle} id="about-heading">
              What I notice
              <span className="point" aria-hidden>
                .
              </span>
            </h2>
            <div>
              <p>
                Before building interfaces, I worked in digital marketing.{' '}
                <Link
                  className={editorialStyles.textLink}
                  href="/gallery"
                  data-preview={galleryLead ? 'photo' : undefined}
                >
                  Photography
                </Link>{' '}
                taught me something else: where to look, and what to leave out.
              </p>
              <TextLink href="/about">More about me</TextLink>
            </div>
          </div>
        </PointerPreview>
      </section>
    </>
  );
}
