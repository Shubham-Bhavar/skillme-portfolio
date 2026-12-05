# Audit — redesign, 5 December 2026

Measured on a local copy of this repository after the editorial redesign (arched portrait, orbits, heatmap; the GSAP, Three.js and 3D avatar version was removed). The numbers below are measured results; nothing is estimated. Where something could not be tested, it says so.

## How it was tested

- **Server:** `python -m http.server` on 127.0.0.1. It sends no gzip and no cache headers, so Lighthouse's transfer sizes and "cache" audits are worse here than on GitHub Pages. It also drops a request now and then when Chrome opens many connections at once; runs where it refused a file (`ERR_CONNECTION_REFUSED`) were discarded and repeated, and the tests ran one at a time.
- **Machine:** a laptop with an Intel Core i5-8350U. It was running slowly that evening: Lighthouse's CPU benchmark index was between 346 and 1064 (about 1000 is normal for it), so absolute scores are low and noisy. That is why the scores below are **paired**: the new build and the live build (the last commit, served on another port) were run in turn, under the same conditions.
- **Browser:** Chrome 158, headless, driven over the DevTools protocol.
- **Lighthouse:** version 13.7.0, simulated throttling, with `--force-prefers-no-reduced-motion` (this machine has Windows animations switched off).

## Lighthouse (paired, 3 runs each, medians)

| Preset | Build | Performance (each run) | FCP | LCP | TBT (each run) | CLS | Script |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Mobile | redesign | 67 (68/67/61) | 1.38 s | 2.20 s | 1.86 s (1.36/2.44/1.86) | 0 | 37.9 KB, 2 files |
| Mobile | live (previous) | 69 (69/71/60) | 2.44 s | 2.44 s | 1.85 s (2.47/1.10/1.85) | 0 | 32.3 KB, 2 files |
| Desktop | redesign | 96 (84/96/98) | 0.51 s | 0.51 s | 132 ms (340/132/60) | 0.002 | 37.9 KB, 2 files |
| Desktop | live (previous) | 68 (67/68/69) | 0.58 s | 0.58 s | 1.37 s (1.42/1.37/1.32) | 0 | 1,108 KB, 11 files |

Every run scored 100 for Accessibility, Best Practices and SEO.

- **Desktop** improved most: the previous build loaded Three.js and the 4.7 MB avatar; this one loads two small scripts and no library.
- **Mobile** is level with the previous build within this machine's noise, and the first paint is a second earlier. An earlier set of three mobile runs, taken while the machine ran at normal speed (benchmark 865–1064), scored 81 (80/87/81).
- **What costs time on phones** is style and layout work for a long page (about 4.8 s on the simulated 4× slower phone), not script: script execution is about 0.2 s. Switching off every animation did not reduce it, so it is spread across the page. During this audit the orbits were changed from animating a custom property to animating only transforms, and the code drawing from `max-width` to `clip-path`, so no endless loop changes layout.

## Behaviour tests (all passed)

The automated suites ran at 375×812, 768×1024 and 1440×900, each with motion on and with reduced motion: 6 combinations.

- **Week 2 suite** (31 checks on phone and tablet, 22 on desktop, where the hamburger is hidden): the hamburger opens and closes with `aria-expanded`; the menu closes on a link, on Escape (focus returns to the button), on a tap outside and on a tap on its empty space; each filter shows the right count with `aria-pressed` and a status line; the empty state; escaping of data; no horizontal overflow; every touch target at least 44px; no console errors.
  - The overflow check now ignores decoration that is clipped inside its own box (the orbits, the ticker), because it cannot be seen or scrolled to.
  - This suite found two real defects, both fixed: a tap on a menu link could fall through to the page (Chrome hit-tested the circular clip of the full-screen menu against the header's box; the circle now sits on a layer behind the links), and the heatmap grew by about 150px when its data arrived, pushing the page down after a jump (its height is now held from the start and its totals are written into the HTML).
- **Keyboard:** Tab through the whole page, with 64 stops at 375 and 768 and 72 at 1440 (with motion, and with reduced motion at 1440). Every stop has a visible focus ring, is not under the sticky header and is fully opaque when focused. The long jump from the hero to the heatmap scrolls smoothly, so the sweep waits 0.9 s per stop.
- **Fallback:** with `motion.js` blocked, everything that waits for an entrance appears 2.5 seconds after the page has loaded, and scrolling is not locked by the opening sequence.
- **Opening sequence:** plays once per visit (`sessionStorage`), never with reduced motion; tabbing during it skips straight to the page.

## Static audit (1440, with every gallery and certificate open)

- **Structure:** one `h1`, no skipped heading levels, no duplicate ids, no ARIA reference to a missing id.
- **Images:** all 18 load, each with `alt`, `width` and `height`.
- **Links:** every link that opens a new tab has `rel="noopener"` and says so to screen readers.
- **Contrast:** text roles measure 17.6, 8.9 and 5.9 : 1 on the page (16.1, 8.1 and 5.4 on cards); dark text on teal 12.6 : 1.
- **No failed requests.**

## Not tested

- Real phones and tablets: all mobile results come from Chrome's device emulation.
- Screen readers: the accessibility tree was checked, but no screen reader was run.
- Safari and Firefox. The orbit sizes use container query units, supported in Safari 16+ and Firefox 110+.
- External links were not re-checked in this audit (they are unchanged from the previous one).
- The live site is checked after the push.
