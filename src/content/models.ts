export type InternalPath = '/' | `/${string}`;
export type Navigation = Readonly<{ label: string; href: InternalPath; index: string }>;
export type SocialLink = Readonly<{ label: string; href: string }>;
export type MediaImage = Readonly<{
  src: InternalPath;
  width: number;
  height: number;
}>;
export type ProjectMedia = MediaImage &
  Readonly<{
    alt: string;
    caption?: string;
    section?: string;
    clip?: InternalPath;
    kind: 'cover' | 'desktop' | 'mobile' | 'app' | 'public';
  }>;
export type CaseSection = Readonly<{
  id: string;
  title: string;
  description: string;
}>;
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
  caseSections?: readonly CaseSection[];
  cover?: ProjectMedia;
  coverTags?: readonly string[];
}>;
export type Experience = Readonly<{
  id: string;
  when: string;
  role: string;
  organization: string;
  description: string;
}>;
