import styles from './footer.module.css';
import { profile, socials } from '@/content/profile';
import { getBrusselsYear } from '@/lib/current-year';
import { CurrentYear } from './current-year';
import { IndexLabel, TextLink } from './editorial';
export function Footer() {
  return (
    <footer className={`${styles.siteFooter} wrap`}>
      <div className={styles.footerMain}>
        <div>
          <IndexLabel index="04">Contact</IndexLabel>
          <h2>
            Get in touch
            <span className="point" aria-hidden>
              .
            </span>
          </h2>
        </div>
        <div className={styles.footerLink}>
          <TextLink href={`mailto:${profile.email}`}>{profile.email}</TextLink>
        </div>
      </div>
      <div className={styles.footerBase}>
        <span>
          {profile.name} · Brussels, BE · <CurrentYear initialYear={getBrusselsYear()} />
        </span>
        <nav aria-label="Social links">
          {socials
            .filter((x) => x.label !== 'Email')
            .map((x) => (
              <TextLink href={x.href} key={x.label}>
                {x.label}
              </TextLink>
            ))}
        </nav>
      </div>
    </footer>
  );
}
