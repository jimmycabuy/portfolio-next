import styles from './navigation.module.css';
import Link from 'next/link';
import { navigation, profile } from '@/content/profile';
import { NavigationLinks, MobileMenu } from './navigation';
export function Header() {
  return (
    <header className={`${styles.masthead} wrap`}>
      <Link href="/" className={styles.monogram} aria-label="JC. — Jimmy Cabuy, home">
        <span aria-hidden>
          JC<span className="point">.</span>
        </span>
      </Link>
      <div className={styles.mastheadCaption}>
        <strong>{profile.name}</strong>
        <span>Front-end / UI</span>
      </div>
      <NavigationLinks className={styles.desktopNav} items={navigation.filter((x) => x.href !== '/')} />
      <MobileMenu items={navigation} />
    </header>
  );
}
