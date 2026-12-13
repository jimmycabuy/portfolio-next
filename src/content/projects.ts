import media from './project-media.json';
import type { InternalPath } from '@/types/navigation.types';
import type { Project, ProjectMedia } from '@/types/project.types';
import { profile } from './profile';

type MappedImage = { src: string; width: number; height: number; clip?: string };
const images: Record<string, MappedImage> = media;
function asset(key: string, kind: ProjectMedia['kind'], alt: string): ProjectMedia {
  const file = images[key];
  if (!file) throw new Error(`Missing project image: ${key}`);
  return {
    ...file,
    src: file.src as InternalPath,
    clip: file.clip as InternalPath | undefined,
    kind,
    alt,
  };
}
function caseCapture(
  key: string,
  section: string,
  kind: 'desktop' | 'mobile',
  alt: string,
  caption: string,
): ProjectMedia {
  return { ...asset(key, kind, alt), section, caption };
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
const expertBrands = [
  { label: 'KIPRUN', href: 'https://www.kiprun.com/en-GB' },
  { label: 'SIMOND', href: 'https://www.simond.com/en-GB' },
  { label: 'VAN RYSEL', href: 'https://www.vanrysel.com/en-GB' },
  { label: 'SOLOGNAC', href: 'https://www.solognac.com/en-GB' },
] as const;

export const projects: readonly Project[] = [
  {
    slug: 'decathlon-c2c',
    label: 'Decathlon C2C',
    title: 'Decathlon / C2C',
    team: 'Decathlon Belgium',
    kind: 'Marketplace / Front-end',
    group: 'featured',
    cover: asset('decathlon-c2c', 'cover', 'Bicycles, a surfboard and sports gear in a workshop'),
    coverTags: ['Decathlon Belgium', 'Marketplace'],
    intro: 'Giving sports gear a second life through peer-to-peer resale.',
    context:
      'Decathlon’s Belgian resale marketplace connects people buying and selling second-hand sports gear. For sellers, publishing a listing means navigating account setup, identity verification and the listing itself.',
    role: 'I’m a front-end developer on C2C and the person my team turns to for UI/UX design. When a feature request comes in from the business, I design the flow and interface in Figma, refine it after review, then build it.',
    contribution:
      'I worked on the seller dashboard, the standalone listing form and reminders for incomplete identity verification. I also contributed to Quick Resale and Locker, two routes into selling for people who had already bought gear from Decathlon.',
    stack: ['TypeScript', 'Svelte / SvelteKit'],
    links: [{ label: 'Visit the marketplace', href: 'https://c2c.decathlon.be/' }],
    caseSections: [
      {
        id: 'seller-dashboard',
        title: 'Seller dashboard',
        description:
          'The seller dashboard gives two ways to start selling and shortcuts to active listings and sales. I worked on reminders that made incomplete identity verification visible without putting it in the way of starting a listing.',
      },
      {
        id: 'seller-journey',
        title: 'Add a product',
        description:
          'I worked on the standalone product form, separate from account setup. The standard route takes sellers through four steps: product details (photos, title and description), category, price and condition, and parcel size.',
      },
      {
        id: 'locker',
        title: 'Locker',
        description:
          'I also contributed to Locker, which lets sellers resell past Decathlon purchases through Quick Resale. Because Decathlon already knows the product, its category and parcel size are included automatically when the listing is published. Sellers are never asked for those fields. They still select the item’s current condition and set their own price.',
      },
    ],
    media: [
      caseCapture(
        'c2c-dashboard-with-sidebar',
        'seller-dashboard',
        'desktop',
        'Seller dashboard with entry points for creating a listing or reselling a Decathlon purchase, plus the blue seller navigation and account shortcuts',
        'Seller dashboard',
      ),
      caseCapture(
        'c2c-listing-form',
        'seller-journey',
        'desktop',
        'Empty Decathlon listing form with four steps, a photo upload, a title and a description',
        'Live seller form · cropped to the product fields',
      ),
      caseCapture(
        'c2c-locker',
        'locker',
        'desktop',
        'Locker with real product photos, suggested price ranges and a resale action per product',
        'Locker · purchase dates and amounts omitted',
      ),
      caseCapture(
        'c2c-quick-resale',
        'locker',
        'desktop',
        'Quick Resale modal with the catalogue photo and prefilled title, followed by suggested pricing and condition choices',
        'Quick Resale form · opened from a Locker item',
      ),
    ],
  },
  {
    slug: 'decathlon-expert-brands',
    label: 'Expert Brands',
    title: 'Decathlon / Expert Brands',
    team: 'Decathlon',
    kind: 'E-commerce / Front-end',
    group: 'featured',
    coverTags: expertBrands.map(({ label }) => label),
    cover: asset('expert-brands', 'cover', 'A trail runner leaping between red rocks'),
    intro: 'A shared front-end approach for four distinct Decathlon brand sites.',
    context:
      'KIPRUN, SIMOND, VAN RYSEL and SOLOGNAC speak to different sporting communities. Each site has to balance product discovery with a distinct editorial identity.',
    role: 'Front-end developer at Decathlon.',
    contribution:
      'I contributed to reusable React components and responsive page layouts in Next.js. The shared approach made it possible to keep common layout patterns while leaving room for each brand’s photography and content.',
    stack: ['React', 'Next.js', 'TypeScript'],
    links: expertBrands,
    caseSections: [
      {
        id: 'kiprun',
        title: 'KIPRUN',
        description:
          'The KIPSTORM LAB product page moves from a studio photography grid to technical details, with scales that put cushioning and stability in context.',
        links: [
          {
            label: 'KIPSTORM LAB product page',
            href: 'https://www.kiprun.com/en-GB/product/road-running-shoes-with-carbon-plate-kiprun-kipstorm-lab_369831--c140m8953316',
          },
        ],
      },
      {
        id: 'simond',
        title: 'SIMOND',
        description:
          'The Quiet Lines gives a backcountry film room to breathe. The mixed-mountaineering listing takes a different approach, putting sorting, product cards and prices up front.',
        links: [
          {
            label: 'The Quiet Lines',
            href: 'https://www.simond.com/en-GB/c/lp/collection-the-quiet-lines',
          },
          {
            label: 'Mixed mountaineering',
            href: 'https://www.simond.com/en-GB/browse/mixed-mountaineering',
          },
        ],
      },
      {
        id: 'van-rysel',
        title: 'VAN RYSEL',
        description:
          'The RCR-F Pro page pairs large bike photography with a side-by-side comparison for riders weighing two builds.',
        links: [
          {
            label: 'RCR-F Pro product page',
            href: 'https://www.vanrysel.com/en-GB/product/road-bike-rcr-f-pro-shimano-dura-ace-di2-12v-signature_358149--c425m8913100',
          },
        ],
      },
      {
        id: 'solognac',
        title: 'SOLOGNAC',
        description:
          'The Heritage page combines field photography with an expandable chronology. The image carries the atmosphere, while the timeline makes the story easy to browse.',
        links: [{ label: 'Heritage page', href: 'https://www.solognac.com/en-GB/c/lp/our-heritage' }],
      },
    ],
    media: [
      caseCapture(
        'kiprun-product-en-gb',
        'kiprun',
        'desktop',
        'Pink KIPSTORM LAB shoes in a product photography grid beside the product details',
        'Product gallery',
      ),
      caseCapture(
        'kiprun-specs-en-gb',
        'kiprun',
        'desktop',
        'KIPSTORM LAB specification panel with cushioning and stability scales and three illustrated benefits',
        'Specifications and performance scales',
      ),
      caseCapture(
        'simond-quiet-lines-en-gb',
        'simond',
        'desktop',
        'The Quiet Lines editorial introduces a backcountry film above a wide mountain scene',
        'The Quiet Lines · editorial',
      ),
      caseCapture(
        'simond-listing-en-gb',
        'simond',
        'desktop',
        'Mixed mountaineering product grid with sorting, Makalu tents and an alpine boot',
        'Mixed mountaineering · product listing',
      ),
      caseCapture(
        'vanrysel-product-en-gb',
        'van-rysel',
        'desktop',
        'Black RCR-F Pro road bike shown beside product details, pricing and ride-use notes',
        'RCR-F Pro · product detail',
      ),
      caseCapture(
        'vanrysel-compare-en-gb',
        'van-rysel',
        'desktop',
        'Two VAN RYSEL road bikes shown side by side with their prices and comparison specifications',
        'Side-by-side bike comparison',
      ),
      caseCapture(
        'solognac-editorial-en-gb',
        'solognac',
        'desktop',
        'Heritage editorial pairs field photography in orange safety clothing with a story about product development',
        'Heritage · photo-led editorial',
      ),
      caseCapture(
        'solognac-history-en-gb',
        'solognac',
        'desktop',
        'Expandable SOLOGNAC history milestones beside a photograph of two stags',
        'Heritage · expandable timeline',
      ),
    ],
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
    year: '2024',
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
    cover: asset(
      'tdj-studio-devices',
      'cover',
      'The thedailyjim studio homepage displayed on a laptop and a phone',
    ),
    media: [
      asset('tdj-studio-home', 'desktop', 'The studio homepage with a row of photographs from Canada'),
      asset('tdj-studio-lightbox', 'desktop', 'The studio photo viewer displaying a lake in Canada'),
      asset('tdj-studio-about-desktop', 'desktop', 'The studio About me section on desktop'),
      asset('tdj-studio-footer-desktop', 'desktop', 'The studio footer on desktop'),
      asset('tdj-studio-mobile', 'mobile', 'The studio homepage on a phone with travel photo strips'),
      asset('tdj-studio-about-mobile', 'mobile', 'The studio About me section on mobile'),
      asset('tdj-studio-footer-mobile', 'mobile', 'The studio footer on mobile'),
    ],
  },
  {
    slug: 'uwork',
    label: 'Uwork',
    title: 'Uwork',
    year: '2022',
    kind: 'Mobile app / Product design',
    group: 'independent',
    intro: 'A mobile app concept that brings job seekers and employers together.',
    context: 'Uwork started at La Capsule as a bootcamp project exploring a simpler hiring experience.',
    role: 'UI/UX design and mobile development.',
    contribution:
      'I helped turn the concept into a working prototype for connecting candidates and employers.',
    stack: ['React Native', 'Node.js', 'MongoDB'],
    links: [{ label: 'Watch the Uwork demo', href: 'https://youtu.be/pDvhGFhw3gk' }],
    cover: asset('1-uwork', 'cover', 'Uwork app project artwork'),
    media: Array.from({ length: 6 }, (_, index) =>
      asset(`uwork-screen-mobile-${index + 1}`, 'app', `Uwork app screen ${index + 1}`),
    ),
  },
  {
    slug: 'jimpad',
    label: 'Jim’s Pad',
    title: 'Jim’s Pad',
    year: '2023',
    kind: 'Web app / Design and development',
    group: 'independent',
    intro: 'A small web app for creating, editing and organizing notes.',
    context: 'Jim’s Pad is a personal project built around the everyday habit of writing things down.',
    role: 'Web designer and developer.',
    contribution:
      'I designed and built the interface and the flows for adding, editing and deleting notes.',
    stack: ['SvelteKit', 'Tailwind CSS', 'Firebase', 'GSAP'],
    links: [{ label: 'Open Jim’s Pad', href: 'https://jimnotespad.vercel.app/' }],
    cover: asset('5-jimpad', 'cover', 'Jim’s Pad project artwork'),
    media: screenshots('Jim’s Pad', 'jimpad', 4, 4),
  },
];
export const featured = projects.filter((p) => p.group === 'featured');
export const independent = projects
  .filter((p) => p.group === 'independent')
  .sort((a, b) => Number(a.year ?? Infinity) - Number(b.year ?? Infinity));
export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
const workOrder = [...featured, ...independent];

export function getNextProject(slug: string): Project | undefined {
  const index = workOrder.findIndex((project) => project.slug === slug);
  return index < 0 ? undefined : workOrder[index + 1];
}
export const workSection = (project: Project) =>
  project.group === 'featured' ? 'selected' : 'independent';
