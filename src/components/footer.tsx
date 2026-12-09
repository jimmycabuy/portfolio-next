'use client';

import { useSyncExternalStore } from 'react';
import styles from './footer.module.css';
import { profile, socials } from '@/content/profile';
import { IndexLabel, TextLink } from './editorial';
const subscribe = () => () => {};

export function Footer() {
  // Read the browser's year rather than freezing it into the static build.
  const year = useSyncExternalStore(
    subscribe,
    () => new Date().getFullYear(),
    () => null,
  );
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
          {profile.name} · Brussels, BE{year !== null && ` · ${year}`}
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
