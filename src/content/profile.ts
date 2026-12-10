import type { MediaImage } from '@/types/media.types';
import type { Navigation, SocialLink } from '@/types/navigation.types';
import type { Experience } from '@/types/profile.types';

export const profile = {
  name: 'Jimmy Cabuy',
  location: 'Brussels, Belgium',
  role: 'Front-end Developer',
  email: 'jimmycabuy@hotmail.com',
  cv: '/document/jimmy_cabuy_resume.pdf',
  portrait: { src: '/media/jimmy-portrait.webp', width: 825, height: 1100 } satisfies MediaImage,
  description:
    'Front-end developer in Brussels, building e-commerce experiences with a focus on UI and UX, from specialist brand storefronts to second-hand marketplaces.',
  photoSite: 'https://thedailyjim-app.vercel.app/',
} as const;

export const navigation = [
  { label: 'Home', href: '/', index: '00' },
  { label: 'Work', href: '/projects', index: '01' },
  { label: 'About', href: '/about', index: '02' },
  { label: 'Photography', href: '/gallery', index: '03' },
  { label: 'Contact', href: '/contact', index: '04' },
] as const satisfies readonly Navigation[];

export const socials = [
  { label: 'Email', href: `mailto:${profile.email}` },
  { label: 'GitHub', href: 'https://github.com/jimmycabuy' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/jimmycabuy/' },
  { label: 'Instagram', href: 'https://instagram.com/jimmycabuy' },
] as const satisfies readonly SocialLink[];

export const experience = [
  {
    id: 'decathlon',
    when: 'June 2023 – Present',
    role: 'Front-end Developer',
    organization: 'Decathlon Belgium',
    description:
      'Front-end work across Decathlon Belgium’s second-hand marketplace and specialist brand websites, from seller onboarding to reusable storefront components.',
  },
  {
    id: 'worldline',
    when: '2023',
    role: 'Technical Consultant',
    organization: 'Worldline',
    description: 'Worked in financial services before moving into front-end product development.',
  },
  {
    id: 'capsule',
    when: '2022',
    role: 'Web Development Bootcamp',
    organization: 'La Capsule',
    description:
      'Intensive JavaScript training that helped me make the move from digital marketing to development.',
  },
  {
    id: 'socialsky',
    when: '2019 – 2021',
    role: 'Social Media Manager',
    organization: 'Socialsky',
    description: 'Digital strategy, campaigns, content production and community management.',
  },
  {
    id: 'ephec',
    when: '2016 – 2019',
    role: 'Bachelor’s degree in e-business',
    organization: 'EPHEC',
    description: 'Studied how commerce, marketing and the web fit together.',
  },
] as const satisfies readonly Experience[];
