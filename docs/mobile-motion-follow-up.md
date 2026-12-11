# Mobile motion follow-up

## What changed

- The floating project preview and its Motion runtime load only for a fine pointer with hover and motion enabled. The desktop input handler retains the first pointer position while the preview chunk loads.
- The desktop navigation indicator now slides with one transform. The server-rendered current-link rule remains available before hydration; touch widths do not position or observe the hidden desktop marker.
- Editorial sections are styled to their opening frame while below the reveal threshold, without keeping paused animations alive. The existing threshold stays one-third of the viewport up from the bottom. On touch, featured covers stay fully visible and only the caption moves; a small arrow gives press feedback.
- The touch hero clips each title line with overflow instead of a clip-path and releases its transform after entry. Desktop masks, gallery gestures, and the menu timing stay in place.

## Lab check

Both versions were built with Node 26 and served with `next start`. For each direct entry, a fresh Playwright iPhone 15 context recorded the distinct Next.js script responses through network idle. Gzip sizes were calculated from the response bodies with Node zlib; these are not Vercel transfer sizes.

| Touch entry         | Scripts before → after |  Minified JS | Gzip estimate |
| ------------------- | ---------------------: | -----------: | ------------: |
| Home and Work, each |                12 → 10 | 641 → 506 kB |  200 → 155 kB |

The result measures fewer bytes to load and parse, not a frame-rate improvement. The interaction checks use Playwright Chromium and Linux WebKit; iOS Safari frame pacing still needs a physical iPhone pass.

For that pass, reload Home in Safari, scroll slowly to Selected work, flick through the project cards, and follow a card then use Back. Compare the title reveal, caption entrance, and first tap against production.
