import styles from './Header.module.css';
import { navigation, profile } from '@/content/profile';
import { BrandLink } from './BrandLink';
import { DesktopNavigation } from './DesktopNavigation';
import { MobileMenu } from './MobileMenu';

export function Header() {
  return (
    <header className={`${styles.masthead} wrap`}>
      <BrandLink name={profile.name} />
      <DesktopNavigation items={navigation.filter((x) => x.href !== '/')} />
      <MobileMenu items={navigation} brandName={profile.name} />
    </header>
  );
}
