import Link from 'next/link';
import { navigation, profile } from '@/content/profile';
import { NavigationLinks, MobileMenu } from './navigation';
export function Header() {
  return (
    <header className="masthead wrap">
      <Link href="/" className="monogram" aria-label="JC. — Jimmy Cabuy, home">
        <span aria-hidden>
          JC<span className="point">.</span>
        </span>
      </Link>
      <div className="masthead-caption">
        <strong>{profile.name}</strong>
        <span>Front-end / UI</span>
      </div>
      <NavigationLinks className="desktop-nav" items={navigation.filter((x) => x.href !== '/')} />
      <MobileMenu items={navigation} />
    </header>
  );
}
