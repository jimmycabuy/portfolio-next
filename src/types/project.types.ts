import type { MediaImage } from './media.types';
import type { InternalPath, SocialLink } from './navigation.types';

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
  links?: readonly SocialLink[];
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
