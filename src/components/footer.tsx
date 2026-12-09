import { profile, socials } from '@/content/profile';
import { IndexLabel, TextLink } from './editorial';
export function Footer() {
  return (
    <footer className="site-footer wrap">
      <div className="footer-main">
        <div>
          <IndexLabel index="04">Contact</IndexLabel>
          <h2>
            Get in touch
            <span className="point" aria-hidden>
              .
            </span>
          </h2>
        </div>
        <div className="footer-link">
          <TextLink href={`mailto:${profile.email}`}>{profile.email}</TextLink>
        </div>
      </div>
      <div className="footer-base">
        <span>Jimmy Cabuy · Brussels, BE</span>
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
