# Final audit — 5 December 2026

Measured on a local copy of this repository. The numbers below are measured results; nothing is estimated. Where something could not be tested, it says so.

## How it was tested

- **Server:** `python -m http.server` on 127.0.0.1. It sends no gzip and no cache headers, so Lighthouse's transfer sizes and "cache" audits are worse here than on GitHub Pages, which compresses and caches.
- **Machine:** a laptop with an Intel Core i5-8350U, running on battery. Lighthouse's CPU benchmark index was between 970 and 1150 in every run reported below.
- **Browser:** Chrome 158, headless, driven over the DevTools protocol.
- **Lighthouse:** version 13.7.0, simulated throttling.
  - Mobile preset: a 412×823 screen at 1.75×, 4× CPU slowdown, 150 ms RTT, about 1.6 Mbit/s.
  - Desktop preset: a 1350×940 screen, no CPU slowdown, 40 ms RTT, 10 Mbit/s.
- **Motion:** each run forces one motion setting with `--force-prefers-no-reduced-motion` or `--force-prefers-reduced-motion`. This test machine has Windows animations switched off, so without the flag Chrome would report reduced motion for every run.
- **Order:** the runs went one after another, never in parallel.

An earlier set of runs on the same day scored much lower (phone 65). Lighthouse's CPU benchmark index read about 500 during those runs, so the machine was running at roughly half speed. A paired check followed, running the build from before the final polish and this build in turn: it scored 91 against 92 (median of 5 each). The final edits made no difference. The slow set is not used below.

## Lighthouse (medians)

| Preset | Motion | Runs | Performance (each run) | FCP | LCP | TBT (each run) | CLS | Speed Index |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Mobile | on | 5 | 98 (99/98/98/82/88) | 1.75 s | 1.75 s | 117 ms (35/117/18/694/454) | 0 | 2.15 s |
| Mobile | reduced | 5 | 95 (99/91/95/85/99) | 1.72 s | 1.72 s | 236 ms (21/336/236/567/54) | 0 | 2.16 s |
| Desktop | on | 3 | 80 (78/80/80) | 0.50 s | 0.50 s | 438 ms (495/438/435) | 0 | 1.17 s |
| Desktop | reduced | 3 | 80 (74/80/85) | 0.48 s | 0.48 s | 455 ms (604/455/346) | 0 | 1.14 s |

Every run scored 100 for Accessibility, Best Practices and SEO.

**What holds the scores back.** Total Blocking Time varies most from run to run on this machine. The Lighthouse audits scoring below 0.9 were:

- On desktop, Three.js is about 814 KB minified and 195 KB gzipped. Parsing it is most of the blocking time, and Lighthouse lists about 448 KB of it as unused. It loads only on desktops with a mouse, after the page has loaded.
- "Unminified CSS/JS", "unused CSS" and "cache lifetime" come from having no build step and from the local server.
- "Image delivery" suggests about 6 KB of savings on mobile and 23 KB on desktop. The logo and the portrait were left as they are.

**Script sent to phones and tablets:** `script.js` and `reveal.js`, 32 KB raw and about 10.5 KB gzipped. GSAP (28 KB gzipped) and `animations.js` load only on desktop with motion allowed. Three.js and `scene.js` load only on desktop with a fine pointer.

## Behaviour tests (all passed)

The automated suites ran at 375×812, 768×1024 and 1440×900, each with motion on and with reduced motion: 6 combinations in all.

- **Week 2 suite** (31 checks on phone and tablet, 22 on desktop, where the hamburger is hidden):
  - The hamburger opens and closes, and `aria-expanded` follows it.
  - The menu closes when a link is chosen, on Escape (focus returns to the button) and on a tap outside.
  - There is one card per `projects` entry.
  - Each of the five filters shows the right count. The active button is styled and marked with `aria-pressed`, and the status line updates.
  - An empty state appears when nothing matches.
  - Text from the data is escaped.
  - There is no horizontal overflow, and every touch target is at least 44px.
  - The console shows no errors.
- **Scroll entrances:**
  - Every card, section title and section mark ends fully visible.
  - Count-ups end on the exact text.
  - The navigation marks Contact when the page is scrolled to the end.
  - No animation is still running at the end.
  - Cards re-rendered by a filter settle to visible.
  - With reduced motion, nothing waits hidden and nothing moves.
- **Keyboard:** Tab through the whole page, with 40 stops at 375, 37 at 768 and 45 at 1440. Every stop:
  - has a visible focus ring
  - is not covered by the sticky header
  - is fully opaque when focused

  This test found a real defect: with motion on, the filter bar could take focus while it was still fading in, at 41% opacity. Content reached by keyboard now appears at once, and the sweep passes at every width.
- **3D stage (desktop):**
  - The stage reports ready, and it renders only while the hero is on screen.
  - The render loop stops when the page is idle.
  - The pointer tilt works.
  - Closing the page disposes of the renderer, geometries and textures.
  - CLS stays at 0.
- **Parallax (desktop, motion on):** the hero portrait moves −9.9px at 200px of scroll and −64px at 900px. With reduced motion it stays at 0.

## Static audit

Checked at all three widths:

- **Structure:** one `h1` and no skipped heading levels; no duplicate ids; no ARIA reference to a missing id; landmarks for header, nav, main and footer.
- **Contrast:** no text below WCAG AA.
- **Targets:** no targets smaller than 24px. Buttons and menu links are at least 44px.
- **Images:** all 18 images load at every width, with the screenshot galleries opened. Every image has `alt`, `width` and `height`. Below-the-fold images are lazy. GiftGenius screenshots and the TechVerse certificate have 720px versions picked by `srcset`.
- **Fonts:** all self-hosted with `font-display: swap`.
- **Links:**
  - Every link that opens a new tab has `rel="noopener"` and says so to screen readers.
  - 14 external links returned HTTP 200.
  - LinkedIn (999) and LeetCode (403) refuse automated requests and must be checked by hand.
- **No failed requests** at any width.

## After this audit: the 3D avatar

My 3D avatar was added to the desktop hero after the numbers above were measured. It makes one 3-second entrance per visit, then stands still. Its own cost, measured in a paired comparison with an identical copy without it, is in [`AVATAR.md`](AVATAR.md): desktop Performance 91 against 100, and TBT 245 ms against 27 ms. Phones and tablets are unchanged, because they never download it.

## Not tested

- Real phones and tablets: all mobile results come from Chrome's device emulation.
- Screen readers: the accessibility tree was checked, but no screen reader was run.
- Safari and Firefox.
- The live GitHub Pages site: this audit ran on the local copy. The live site still serves the previous version until the changes are pushed.
