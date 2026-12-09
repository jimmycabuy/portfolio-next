import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { isSectionActive, NavigationLinks } from '@/components/navigation';
import { navigation } from '@/content/profile';
vi.mock('next/navigation', () => ({ usePathname: () => '/projects/decathlon-c2c' }));
describe('navigation', () => {
  it('keeps the correct section active on detail pages', () => {
    expect(isSectionActive('/projects/uwork', '/projects')).toBe(true);
    expect(isSectionActive('/projects-old', '/projects')).toBe(false);
    expect(isSectionActive('/about', '/')).toBe(false);
  });
  it('exposes the active section to assistive technology', () => {
    render(<NavigationLinks items={navigation} />);
    expect(screen.getByRole('link', { name: 'Work' })).toHaveAttribute('aria-current', 'location');
    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current');
  });
});
