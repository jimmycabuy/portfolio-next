# Creative motion · QA notes

## Interaction design

- The hero uses CSS masks and short staggered entrances. Route titles animate on arrival without an exit gate. The original palette, Inter Variable and layout geometry remain in place.
- Work uses spring-backed Motion values for cursor position; React renders on the change of active preview, not on each pointer move. Touch opens the project on the first tap, with a press state instead of a cursor preview.
- Mobile navigation and gallery keep native dialogs. The gallery responds to horizontal touch swipes without intercepting vertical scroll or pinch zoom. Keyboard controls and focus restoration are kept. Reduced motion removes optional movement.
- Case studies use a reading-progress line and lightweight viewport-triggered reveals. The cover has a short arrival treatment, not a cross-route shared element. A thumbnail-to-viewer shared element was not enabled because gallery crops differ from the full frame.
- The Decathlon chapters use locally stored WebP captures of public pages. No authenticated seller dashboard or private data was captured.

## Search and sharing

- The public hostname verified for this review was `jimmycabuy.vercel.app`. The app uses that as the fallback canonical origin. `NEXT_PUBLIC_SITE_URL` is the explicit override for a verified custom production domain.
- Canonical elements, Open Graph URLs and sitemap entries use the same origin. Preview builds send no-index metadata. No hosting or DNS settings changed.

## Measurements

Measurements are local and synthetic, not a PageSpeed score and not field data. Chromium used the iPhone 15 viewport with CPU slowed 4× and no network throttle. Each page was loaded in three fresh browser contexts. After each load, the same menu-open and menu-close interactions were replayed. LCP, CLS and the interaction sample were collected with `web-vitals` 6.2.3. Static screenshots were also checked at desktop, tablet and phone sizes.

| Page | LCP before → after | CLS before → after | Menu INP sample before → after |
| ---- | -----------------: | -----------------: | -----------------------------: |
| Home |       172 → 172 ms |              0 → 0 |                     80 → 64 ms |
| Work |       264 → 208 ms |              0 → 0 |                     80 → 64 ms |

The interaction values cover only the scripted menu interactions. Actual LCP and INP vary with device, network, contention and real interaction patterns. Touch checks in Chromium emulation and WebKit CI do not replace testing on a physical iPhone.
