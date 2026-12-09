import media from './project-media.json';
import type { InternalPath, Project, ProjectMedia } from './models';
import { profile } from './profile';

type MappedImage = { src: string; width: number; height: number; animation?: string };
const images: Record<string, MappedImage> = media;
function asset(key: string, kind: ProjectMedia['kind'], alt: string): ProjectMedia {
  const file = images[key];
  if (!file) throw new Error(`Missing project image: ${key}`);
  return {
    ...file,
    src: file.src as InternalPath,
    animation: file.animation as InternalPath | undefined,
    kind,
    alt,
  };
}
function screenshots(label: string, prefix: string, desktop: number, mobile: number) {
  return (['desktop', 'mobile'] as const).flatMap((kind) =>
    Array.from({ length: kind === 'desktop' ? desktop : mobile }, (_, index) => {
      const n = index + 1;
      return asset(
        `${prefix}-screen${kind === 'mobile' ? '-mobile' : ''}-${n}`,
        kind,
        `${label}: ${kind} screenshot ${n}`,
      );
    }),
  );
}
const c2cPhotograph = {
  src: '/media/c2c-public.webp',
  width: 1600,
  height: 1345,
  kind: 'public',
  alt: 'A bike, a board and other sports gear in a workshop',
} as const satisfies ProjectMedia;

export const projects: readonly Project[] = [
  {
    slug: 'decathlon-c2c',
    label: 'Decathlon C2C',
    title: 'Decathlon / C2C',
    team: 'Decathlon Belgium',
    kind: 'Marketplace / Front-end',
    group: 'featured',
    visual: 'c2c',
    intro: 'Giving sports gear a second life through peer-to-peer resale.',
    context:
      'Decathlon’s Belgian marketplace lets people buy and sell second-hand sports gear. The interface needs to make that journey easy to follow, from browsing to listing an item.',
    role: 'Front-end developer on the Decathlon Belgium product team.',
    contribution: 'I contributed to the browsing experience, listings and the seller journey.',
    stack: ['TypeScript', 'Svelte / SvelteKit'],
    links: [{ label: 'Visit the marketplace', href: 'https://c2c.decathlon.be/' }],
    media: [c2cPhotograph],
  },
  {
    slug: 'decathlon-expert-brands',
    label: 'Expert Brands',
    title: 'Decathlon / Expert Brands',
    team: 'Decathlon',
    kind: 'E-commerce / Front-end',
    group: 'featured',
    visual: 'brands',
    intro: 'Four distinct sports brands, with a shared approach to building the web.',
    context:
      'KIPRUN, SIMOND, VAN RYSEL and SOLOGNAC each have their own editorial voice and product range. The project spans their brand websites.',
    role: 'Front-end developer at Decathlon.',
    contribution: 'I worked on modular web experiences, from reusable components to page layouts.',
    stack: ['React', 'Next.js', 'TypeScript'],
    links: [
      { label: 'KIPRUN', href: 'https://kiprun.com' },
      { label: 'SIMOND', href: 'https://simond.com' },
      { label: 'VAN RYSEL', href: 'https://vanrysel.com' },
      { label: 'SOLOGNAC', href: 'https://solognac.com' },
    ],
    media: [],
  },
  {
    slug: 'evidensy',
    label: 'Evidensy',
    title: 'Evidensy',
    year: '2024',
    kind: 'Marketing website / Freelance',
    group: 'featured',
    intro: 'A website introducing a biomedical intelligence product.',
    context:
      'Evidensy is a biomedical intelligence product for clinical teams. This project was its marketing website, not the clinical application itself.',
    role: 'Freelance web designer and front-end developer.',
    contribution:
      'I designed and developed the site, focusing on how its layout and interactions introduce the product to its audience.',
    stack: ['SvelteKit', 'Tailwind CSS', 'GSAP', 'Three.js'],
    links: [{ label: 'Visit Evidensy', href: 'https://evidensy.vercel.app/' }],
    cover: asset('6-evidensy', 'cover', 'Evidensy website project artwork'),
    media: screenshots('Evidensy', 'evidensy', 5, 4),
  },
  {
    slug: 'thedailyjim',
    label: 'thedailyjim',
    title: 'thedailyjim',
    kind: 'Photography / Web design',
    group: 'independent',
    intro: 'An independent home for my travel and street photography.',
    context:
      'thedailyjim is my photography practice. It brings together work made on the street and on the road.',
    role: 'Photographer, web designer and developer.',
    contribution:
      'I designed the site around the way I shoot and sequence my work: images lead, with just enough text to give them a place.',
    stack: ['SvelteKit'],
    links: [{ label: 'Visit the photography studio', href: profile.photoSite }],
    cover: asset('2-tdj', 'cover', 'thedailyjim photography website project artwork'),
    media: screenshots('thedailyjim', 'tdj', 7, 7),
  },
];
export const featured = projects.filter((p) => p.group === 'featured');
export const independent = projects.filter((p) => p.group === 'independent');
export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
export const workSection = (project: Project) =>
  project.group === 'featured' ? 'selected' : 'independent';
