import styles from '@/components/ui/Editorial.module.css';
import { Divider } from '@/components/ui/Divider/Divider';
import { PageIntro } from '@/components/ui/PageIntro/PageIntro';
import { TextLink } from '@/components/ui/TextLink/TextLink';
import framingStyles from '@/features/gallery/components/FramingStudy/FramingStudy.module.css';
import { FramingStudy } from '@/features/gallery/components/FramingStudy/FramingStudy';
import { GalleryGrid } from '@/features/gallery/components/GalleryGrid/GalleryGrid';
import { gallery } from '@/content/gallery';
import { profile } from '@/content/profile';
import { pageMetadata } from '@/lib/site';
export const metadata = pageMetadata(
  'Photography',
  'Street and travel photography by Jimmy Cabuy, also known as thedailyjim.',
  '/gallery',
);
export default function GalleryPage() {
  const framingPhoto = gallery.find((photo) => photo.name === 'sf-golden');
  return (
    <>
      <PageIntro
        index="03"
        label="Photography / Field notes"
        title="Photos"
        description="Places I’ve passed through, light that stayed with me. A street and travel notebook by thedailyjim."
      />
      <section className={`wrap ${styles.section}`} aria-label="Photo gallery">
        <Divider index="01" aside={<TextLink href={profile.photoSite}>thedailyjim studio</TextLink>}>
          {gallery.length} photographs
        </Divider>
        <GalleryGrid items={gallery} />
      </section>
      {framingPhoto && (
        <section
          id="framing-studies"
          className={`wrap ${styles.section}`}
          aria-labelledby="framing-studies-title"
        >
          <Divider index="02">Responsive Composition</Divider>
          <h2 className={framingStyles.title} id="framing-studies-title">
            Framing Studies<span className="point">.</span>
          </h2>
          <p className={framingStyles.intro}>
            One photograph, two formats. Move the frame, then see what makes it into the final crop.
          </p>
          <FramingStudy image={framingPhoto.image} />
        </section>
      )}
    </>
  );
}
