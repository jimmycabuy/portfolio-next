# Jimmy Cabuy · Developer Portfolio

A Next.js portfolio for Jimmy Cabuy, a front-end developer based in Brussels. It includes a curated work index, case studies, photography, a résumé and contact details.

## Getting started

Install Node.js 22.13 or newer, then run:

```bash
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000).

## Checks

```bash
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install --with-deps chromium webkit
PW_WEBKIT=1 npm run test:e2e
```

Browser tests cover navigation, keyboard focus, photo framing, reduced motion and accessibility checks with Axe. Use `PW_CHROMIUM_BINARY` to point to a compatible system Chromium.

## Structure

- `src/app`: App Router pages, metadata and sitemap.
- `src/content`: typed case studies, profile and photography data.
- `src/components`: shared editorial components and interactive features.
- `public/media`: prepared image assets.
- `tests`: unit and browser tests.

Featured cards on Home and the complete Work index both link to case studies. Each case study links back to its section. The photography grid uses dedicated desktop and mobile crops and opens the full upright photograph. Motion is reduced when requested by the operating system. Contact uses the visitor’s email app and a copy-address action; the application does not send email.

## Styles

Keep design tokens, the document baseline, focus and reduced-motion defaults in `src/app/globals.css`. Styles specific to a route or component live in a colocated CSS Module. The shared editorial module contains reusable headings, labels and link styles. Interaction tests use roles and names, or stable test IDs for visual sub-elements, rather than generated class names.

## Deploying to Vercel

Import the repository as a Next.js project. Set `NEXT_PUBLIC_SITE_URL` to the canonical production URL before building. The default is `https://www.jimmycabuy.com`. No API keys or database are required.

`npm run build:preview` creates a static export in `out/` for review.
