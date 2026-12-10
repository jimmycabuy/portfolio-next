import styles from '../Editorial.module.css';
import Link from 'next/link';
import type { ReactNode } from 'react';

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
