import styles from './editorial.module.css';
import Link from 'next/link';
import type { ReactNode } from 'react';
export function IndexLabel({ index, children }: { index?: string; children: ReactNode }) {
  return (
    <span className={styles.indexLabel}>
      {index && (
        <span className={styles.indexNumber} aria-hidden>
          {index}
        </span>
      )}
      {children}
    </span>
  );
}
type TextLinkProps = Readonly<{
  href: string;
  children: ReactNode;
  className?: string;
}>;

export function OutboundLink({ href, children, className }: TextLinkProps) {
  const newTab = !href.startsWith('mailto:') && !href.startsWith('tel:');

  return (
    <a
      className={className}
      href={href}
      target={newTab ? '_blank' : undefined}
      rel={newTab ? 'noopener noreferrer' : undefined}
    >
      {children}
    </a>
  );
}

export function TextLink({ href, children, className = '' }: TextLinkProps) {
  const style = className ? `${styles.textLink} ${className}` : styles.textLink;
  return href.startsWith('/') && !href.endsWith('.pdf') ? (
    <Link className={style} href={href}>
      {children}
    </Link>
  ) : (
    <OutboundLink className={style} href={href}>
      {children}
    </OutboundLink>
  );
}
export function PageIntro({
  index,
  label,
  title,
  description,
}: {
  index: string;
  label: string;
  title: string;
  description: string;
}) {
  return (
    <section className={`${styles.pageIntro} wrap`}>
      <IndexLabel index={index}>{label}</IndexLabel>
      <div className={styles.pageIntroGrid}>
        <h1 className={`${styles.pageTitle} ${styles.introMotion}`}>
          {title}
          <span className="point" aria-hidden>
            .
          </span>
        </h1>
        <p>{description}</p>
      </div>
    </section>
  );
}
export function Divider({
  index,
  children,
  aside,
}: {
  index: string;
  children: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <div className={styles.divider}>
      <IndexLabel index={index}>{children}</IndexLabel>
      {aside}
    </div>
  );
}
