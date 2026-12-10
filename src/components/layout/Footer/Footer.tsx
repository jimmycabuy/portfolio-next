'use client';

import { useSyncExternalStore } from 'react';
import styles from './Footer.module.css';
import { EditorialReveal } from '@/components/motion/EditorialReveal/EditorialReveal';
import { profile, socials } from '@/content/profile';
import { IndexLabel } from '@/components/ui/IndexLabel/IndexLabel';
import { TextLink } from '@/components/ui/TextLink/TextLink';
const subscribe = () => () => {};

export function Footer() {
  const year = useSyncExternalStore(
    subscribe,
    () => new Date().getFullYear(),
    () => null,
  );
  return (
    <footer className={`${styles.siteFooter} wrap`}>
      <EditorialReveal className={styles.footerMain}>
        <div>
          <IndexLabel index="04">Contact</IndexLabel>
          <h2>
            <a href={`mailto:${profile.email}`} className={styles.footerGreeting}>
              Get in touch
              <span className="point" aria-hidden>
                .
              </span>
            </a>
          </h2>
        </div>
        <div className={styles.footerLink}>
          <TextLink href={`mailto:${profile.email}`}>{profile.email}</TextLink>
        </div>
      </EditorialReveal>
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
