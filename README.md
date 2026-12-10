# Jimmy Cabuy — Developer Portfolio

I’m a front-end developer based in Brussels, working where interface design meets e-commerce. This portfolio brings together the marketplaces and storefronts I’ve worked on, a few independent projects, and my photography.

[Visit the live portfolio](https://jimmycabuy.vercel.app/)

## Preview

<img src="docs/images/portfolio-desktop.webp" width="665" alt="Desktop homepage with oversized black typography, an off-white background and a monochrome portrait.">
<img src="docs/images/portfolio-mobile.webp" width="185" alt="The same homepage on mobile, with the title stacked above the portrait and project links.">

## About the project

The site is built around two ways of looking: reading through a case study and browsing a series of photographs. The Work index leads with the projects; each case then explains the context, my role and what I contributed. The gallery lets the images set the pace, with responsive crops in the grid and the full frame in the viewer.

## Tech stack

- **Application:** Next.js App Router, React and strict TypeScript.
- **Interface:** Tailwind CSS, colocated CSS Modules, Inter Variable and Motion for React.
- **Quality:** ESLint, Prettier, Vitest, React Testing Library, Playwright and axe. GitHub Actions runs the checks.

## Design & Motion

Off-white paper, near-black type and small vermilion accents give the pages an editorial rhythm. The hero reveals its name in two beats. On Work, previews follow the pointer with a spring and a masked transition; on touchscreens, a tap opens the project directly. The menu and photo viewer keep native dialog semantics, with keyboard focus restoration and swipe navigation in the gallery.

Shared timings and easing keep the motion consistent. `prefers-reduced-motion` removes nonessential movement without removing any controls or content.

## Getting started

Install Node.js 26 LTS, then run:

```bash
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000).

## Project structure

| Path                                               | Responsibility                                                         |
| -------------------------------------------------- | ---------------------------------------------------------------------- |
| `src/app`                                          | App Router pages, layouts, metadata and route-specific composition.    |
| `src/components/layout`                            | Shared header, navigation and footer.                                  |
| `src/components/ui` and `src/components/motion`    | Editorial primitives and reusable interaction components.              |
| `src/features/projects` and `src/features/gallery` | Domain-specific components, CSS Modules and local interaction logic.   |
| `src/types` and `src/content`                      | Shared domain contracts and the content that uses them.                |
| `src/lib`                                          | Shared motion presets, viewport observation and site metadata helpers. |
| `public/media` and `tests`                         | Portfolio assets and component, content and browser tests.             |

Each component has a PascalCase folder with a matching `.tsx` file and its CSS Module when needed, for example `PointerPreview/PointerPreview.tsx` and `PointerPreview/PointerPreview.module.css`. The header keeps its closely related brand and navigation pieces together. Shared editorial styles stay in `components/ui/Editorial.module.css`; the case-study stylesheet lives in `features/projects/styles/`, not in a component folder.

Use direct `@/` imports across domains and relative imports for nearby files. Hooks follow `useSomething.ts`, utilities use camelCase, and feature-specific helpers stay in their feature. App Router files keep Next.js names such as `page.tsx`. Route composition stays server-side; only interactive entry points opt into client components.

## Quality

```bash
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium webkit
PW_WEBKIT=1 npm run test:e2e
```

Playwright runs against the production build and covers navigation, touch gestures, focus, reduced motion and automated axe checks. On Linux, add `--with-deps` to the Playwright install command if browser system packages are missing.

Images use explicit dimensions and responsive loading. Canonical URLs, Open Graph metadata and the sitemap share one site origin. See [the motion QA notes](docs/motion-qa.md) for the local performance measurements and their limits.

## Author

**Jimmy Cabuy** · [Portfolio](https://jimmycabuy.vercel.app/) · [LinkedIn](https://www.linkedin.com/in/jimmycabuy/)
