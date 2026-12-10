import styles from '@/components/ui/Editorial.module.css';
import { Divider } from '@/components/ui/Divider/Divider';
import { PageIntro } from '@/components/ui/PageIntro/PageIntro';
import { TextLink } from '@/components/ui/TextLink/TextLink';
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
    </>
  );
}
