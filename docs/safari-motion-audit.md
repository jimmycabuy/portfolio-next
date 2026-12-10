# Mobile motion audit · PR #7

**Scope:** the portfolio preview, not production. The design, interaction order and motion durations outside the menu are unchanged.

## Findings and changes

| Path                                      | What the previous code did                                                                                                                                                                                                     | What changed                                                                                                                                                                                                                                                                                                 |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Home, route titles and case-study reveals | Animating `clip-path` on the portrait, large titles and case-study images could add paint work while text and images entered together. The hero’s text already moved inside a stationary mask.                                 | Touch devices animate those larger surfaces with transform and opacity. The hero’s stationary text mask and the desktop animated masks are retained. The approach does not force additional GPU layers.                                                                                                      |
| Scroll reveals and reading progress       | Editorial reveals synchronously read each target’s bounds during setup. Both images in a case-study pair could start together. The previous scroll tracker measured the article’s offset and dimensions again while scrolling. | One observer uses its own intersection data, skips already-visible items, and reveals each case image at its own position. Reading progress caches the article’s bounds and updates one transform per frame, measuring again on resize.                                                                      |
| Gallery and input                         | Thumbnail arrivals and full-image decoding could coincide with the modal opening; changing a photo also rebuilt the thumbnail element tree. Swipe wrote styles on each pointer event.                                          | The existing image stage keeps its dimensions. The full image enters after decoding, while loaded thumbnails reveal only in view. The tile tree is isolated from dialog updates, and drag writes are coalesced per frame. Desktop hover listeners are not installed on touch-only or reduced-motion devices. |
| Menu exit                                 | Close and Escape played a single 160 ms sheet fade. Selecting a different route deliberately bypassed it and closed the dialog immediately. There was no exit stagger.                                                         | One 280 ms exit sequence reverses the label stagger, then fades the panel. The native dialog remains in the top layer until completion; navigation can begin immediately beneath it. Focus returns to the trigger for dismissal and to main content for a new route. Reduced motion closes immediately.      |

## Measurements and limits

Five local production-build runs per variant, Chromium with a 390 × 844 touch viewport and 4× CPU slowdown, with the first warm-up run discarded. The table shows medians of main-thread `Paint` trace events and their summed duration. The Home window covers the entrance; the case-study window includes ten fixed scroll steps.

| Scenario          | Paint events before → after | Main-thread paint time before → after |
| ----------------- | --------------------------: | ------------------------------------: |
| Home entrance     |                     27 → 24 |                      19.04 → 12.22 ms |
| Case-study scroll |                     42 → 33 |                      38.59 → 28.40 ms |

In a separate ten-step scroll probe, both Chromium and WebKit previously read the article’s `offsetTop` and `clientHeight` 20 times each. The new implementation made none of those reads and measured its bounding box once in Chromium and seven times in WebKit. It measures on size changes, not for each scroll sample. Overall layout time did not improve consistently, and the median count of animation-frame callback gaps above ~33 ms did not drop. The paint results therefore do not imply a measured frame-rate gain.

In a focused gesture probe, 20 pointer events delivered within one frame changed from 20 inline drag-offset writes to one. The reduced write count is independent of the gallery’s animation duration.

A physical iPhone was not available. Playwright WebKit here is Linux headless WebKit with iPhone emulation, not Mobile Safari on Apple hardware. Chromium tracing reports rendering work on the test machine rather than presented iOS frames. These runs identify and reduce specific work; they do not establish an iPhone frame-rate guarantee. If a gesture still stutters on device, the next useful capture is Safari Web Inspector’s [Rendering Frames timeline](https://webkit.org/web-inspector/timelines-tab/) while reproducing that gesture.

## Regression coverage

- Portrait and route entrances at 320, 390 and 430 CSS pixels; desktop masked variant; reduced motion.
- Menu Close, Escape, route and same-route selection, focus restoration, rapid double close and resize across the breakpoint.
- Stable photo stage during a deliberately delayed image request, directional swipes, rapid navigation and closing mid-drag.
- Case-study progress, desktop pointer previews, keyboard flows and the existing accessibility suite.

## Follow-up from iPhone preview review

- The menu exit now lasts 300 ms. Complete rows move up in reverse order while the panel fades sooner and more gradually. Navigation still starts immediately and reduced motion still closes the dialog without an animation.
- Below-fold titles, project rows and case-study media now lift and fade with enough contrast to read as they enter. The shared observer lets content travel one third of the screen before playing its reveal. Offscreen targets hold their opening frame so there is no fully-visible flash before motion. Content already in view is left alone. The animations do not change document layout, run once, and are disabled in reduced motion.
- Once the current lightbox photo is decoded, the viewer prepares its two neighbors at low priority (unless the browser reports data saver). It reuses those image elements when switching and keeps the previous photo visible until the next one is ready. Tests exercise delayed and failed requests as well as a preloaded switch.
- Browser Back to Work now restores the section even when WebKit restores the page without its scroll position. The anchor fix is covered by the Independent → Uwork → Back → Forward regression.
