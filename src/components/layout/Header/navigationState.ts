export function isSectionActive(path: string, href: string): boolean {
  return path === href || (href !== '/' && path.startsWith(href + '/'));
}
