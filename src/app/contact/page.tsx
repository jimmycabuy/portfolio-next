import editorialStyles from '@/components/ui/Editorial.module.css';
import styles from './page.module.css';
import { OutboundLink, TextLink } from '@/components/ui/TextLink/TextLink';
import { PageIntro } from '@/components/ui/PageIntro/PageIntro';
import { CopyEmail } from '@/components/ui/CopyEmail/CopyEmail';
import { profile, socials } from '@/content/profile';
import { pageMetadata } from '@/lib/site';
export const metadata = pageMetadata(
  'Contact',
  'Email Jimmy Cabuy or find him on LinkedIn and GitHub.',
  '/contact',
);
export default function ContactPage() {
  return (
    <>
      <PageIntro
        index="04"
        label="Correspondence"
        title="Contact"
        description="Have a project in mind, a question about my work, or just want to say hello? Drop me a line."
      />
      <section
        className={`wrap ${editorialStyles.section} ${styles.contactGrid}`}
        aria-label="Contact details and social links"
      >
        <div>
          <a className={styles.contactEmail} href={`mailto:${profile.email}`}>
            {profile.email}
          </a>
          <div className={styles.contactActions}>
            <TextLink href={`mailto:${profile.email}`}>Open email app</TextLink>
          </div>
          <div className="mt-4">
            <CopyEmail email={profile.email} />
          </div>
        </div>
        <ul className={styles.socialIndex}>
          {socials
            .filter((x) => x.label !== 'Email')
            .map((x) => (
              <li key={x.href}>
                <OutboundLink href={x.href}>
                  <span>{x.label}</span>
                  <span aria-hidden>+</span>
                </OutboundLink>
              </li>
            ))}
          <li>
            <OutboundLink href={profile.cv}>
              <span>Resume</span>
              <span>PDF</span>
            </OutboundLink>
          </li>
        </ul>
      </section>
    </>
  );
}
