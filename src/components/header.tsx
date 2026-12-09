import styles from './navigation.module.css';
import { navigation, profile } from '@/content/profile';
import { BrandLink, NavigationLinks, MobileMenu } from './navigation';
export function Header() {
  return (
    <header className={`${styles.masthead} wrap`}>
      <BrandLink name={profile.name} />
      <NavigationLinks className={styles.desktopNav} items={navigation.filter((x) => x.href !== '/')} />
      <MobileMenu items={navigation} brandName={profile.name} />
    </header>
  );
}
