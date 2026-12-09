export type InternalPath = '/' | `/${string}`;
export type Navigation = Readonly<{ label: string; href: InternalPath; index: string }>;
export type SocialLink = Readonly<{ label: string; href: string }>;
export type MediaImage = Readonly<{
  src: InternalPath;
  width: number;
  height: number;
  animation?: InternalPath;
}>;
export type ProjectMedia = MediaImage &
  Readonly<{ alt: string; caption?: string; kind: 'cover' | 'desktop' | 'mobile' | 'public' }>;
export type ProjectGroup = 'featured' | 'independent';
export type Project = Readonly<{
  slug: string;
  label: string;
  title: string;
  kind: string;
  year?: string;
  team?: string;
  group: ProjectGroup;
  intro: string;
  context: string;
  role: string;
  contribution: string;
  stack: readonly string[];
  links: readonly SocialLink[];
  media: readonly ProjectMedia[];
  cover?: ProjectMedia;
  visual?: 'c2c' | 'brands';
}>;
export type Experience = Readonly<{
  id: string;
  when: string;
  role: string;
  organization: string;
  description: string;
}>;
