import styles from './home.module.css';
import editorialStyles from '@/components/ui/Editorial.module.css';
import Link from 'next/link';
import { Divider } from '@/components/ui/Divider/Divider';
import { IndexLabel } from '@/components/ui/IndexLabel/IndexLabel';
import { TextLink } from '@/components/ui/TextLink/TextLink';
import { EditorialReveal } from '@/components/motion/EditorialReveal/EditorialReveal';
import { Media } from '@/components/ui/Media/Media';
import { FeaturedProjects } from '@/features/projects/components/ProjectList/ProjectList';
import { PointerPreview, type PreviewPicture } from '@/components/motion/PointerPreview/PointerPreview';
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
            <h1 id="hero-title" className={styles.heroName} aria-label="Jimmy Cabuy">
              <span className={styles.heroLine}>
                <span>Jimmy</span>
              </span>
              <span className={styles.heroLine}>
                <span>
                  Cabuy
                  <span className={styles.heroPoint} aria-hidden>
                    .
                  </span>
                </span>
              </span>
            </h1>
            <p className={styles.heroRole}>Front-end Developer</p>
            <p className={styles.heroNote}>
              I build the front end of online shops and marketplaces, with a designer’s eye for how they
              feel.
            </p>
            <div className={styles.heroActions}>
              <Link href="/projects" className={styles.solidLink}>
                Explore work
              </Link>
              <TextLink href={profile.cv}>Resume · PDF</TextLink>
            </div>
          </div>
          <figure className={styles.heroPortrait}>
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
        <EditorialReveal>
          <h2 className={editorialStyles.sectionTitle} id="work-heading">
            Selected work
            <span className="point" aria-hidden>
              .
            </span>
          </h2>
        </EditorialReveal>
        <FeaturedProjects projects={featured} />
      </section>
      <section className={`wrap ${editorialStyles.section}`} aria-labelledby="about-heading">
        <Divider index="02">Away from the keyboard</Divider>
        <PointerPreview items={preview}>
          <EditorialReveal className={styles.sidebarGrid}>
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
          </EditorialReveal>
        </PointerPreview>
      </section>
    </>
  );
}
