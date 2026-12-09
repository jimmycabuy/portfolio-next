import Link from 'next/link';
import type { ReactNode } from 'react';
export function IndexLabel({ index, children }: { index?: string; children: ReactNode }) {
  return (
    <span className="index-label">
      {index && (
        <span className="index-number" aria-hidden>
          {index}
        </span>
      )}
      {children}
    </span>
  );
}
export function TextLink({
  href,
  children,
  className = '',
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  const style = 'text-link ' + className;
  return href.startsWith('/') && !href.endsWith('.pdf') ? (
    <Link className={style} href={href}>
      {children}
    </Link>
  ) : (
    <a className={style} href={href}>
      {children}
    </a>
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
    <section className="page-intro wrap">
      <IndexLabel index={index}>{label}</IndexLabel>
      <div className="page-intro-grid">
        <h1 className="page-title intro-motion">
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
    <div className="divider">
      <IndexLabel index={index}>{children}</IndexLabel>
      {aside}
    </div>
  );
}
