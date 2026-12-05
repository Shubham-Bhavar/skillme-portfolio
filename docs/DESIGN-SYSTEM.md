# Design system

How this portfolio looks, moves and behaves, and why. Every value below lives once, as a token in `:root` at the top of [`style.css`](../style.css). Components use the tokens, never raw values.

## Direction

A dark, three-dimensional room set in a serif. The page is calm and ink-dark; depth and colour are saved for a few moments that carry the work:

1. **The hero stage:** a real Three.js floor and light behind the portrait on desktop, built to receive the 3D avatar later.
2. **The portrait,** which turns towards the pointer.
3. **Each showcase project's lead screenshot,** standing turned in 3D.
4. **Keycap buttons,** the signature detail: every primary action is a key you press.

Everything around those moments stays quiet: navigation, text, borders and cards use the neutral ramp and a single accent.

## Colour

| Role | Token | Value | Use |
| --- | --- | --- | --- |
| Page | `--color-bg` | `#0B0D12` | the page, and the colour the 3D stage fades into |
| Band | `--color-bg-secondary` | `#10141D` | every other section, so neighbours never blend |
| Surface | `--color-surface` | `#151B26` | cards |
| Raised | `--color-surface-raised` | `#1B2432` | buttons and chips on cards |
| Text | `--color-text` | `#F4F4F5` | headings and body (15.7 : 1 on a card) |
| Secondary | `--color-text-secondary` | `#A1A1AA` | lead text, descriptions (6.7 : 1) |
| Muted | `--color-text-muted` | `#8A909C` | labels, meta (5.4 : 1) |
| Accent | `--color-accent` | `#42E8C5` | what you can act on, or the one figure that matters |
| Accent hover | `--color-accent-hover` | `#65F0D3` | hover state of the accent only |
| Line | `--color-border` | `#252C38` | hairlines between and around things |

Rules:

- **One accent.** Teal marks the primary action, the current filter, the current section in the navigation, the email address, the medal standings and the LeetCode total. The signature is the short teal mark on each section's top rule with its mono section number. Everything else that is only decoration (numerals, card edges, profile monograms) uses the neutral ramp and turns teal only on hover or focus. It never fills a large area.
- **Text on teal is dark** (`--color-on-accent`), because white on `#42E8C5` fails contrast.
- **Depth comes from surface steps and hairlines,** not glow. Shadows are neutral black, and appear only under things that stand in 3D.

## Type

The two families below are served from `fonts/`. The four Inria Serif styles used on the first screen are preloaded, so the text appears in its own face at the first paint.

- **Inria Serif** for everything people read: bold headings, light lead text, and italic labels and emphasis.
- **IBM Plex Mono**, small, for anything machine-like: section numbers, project numbers, technology tags, filter counts, the status line and gallery counts.
- A fixed scale from `--text-xs` (13px, mono only) to `--text-5xl` (fluid, the hero name). The large sizes use `clamp()`, so they scale with the screen without breakpoints.
- Numbers that count up use `tabular-nums`, so their width never jumps.
- The hero name is the only carved (extruded) text on the page.

## Space and layout

- **A 4px grid:** `--space-1` (4px) to `--space-9` (96px).
- Sections breathe with `--section-space`, which is fluid from 56px on phones to 128px on wide screens.
- The content width is 1200px. `--page-gutter` keeps edges aligned even where a band runs full width.
- **Mobile first.** Breakpoints:

  | Width | Change |
  | --- | --- |
  | below 30rem (480px) | contact links drop to the body size |
  | 40rem (640px) | project screenshot galleries go to two columns |
  | below 48rem (768px) | card rows swipe sideways |
  | 48rem (768px) | project cards go to two columns |
  | 64rem (1024px) | desktop layout, hero split, the 3D stage |
  | 72rem (1152px) | the full navigation replaces the Menu button |

- **Card rows (`data-rail`):** on phones, the four principles, the hackathon rankings and the certificates swipe sideways instead of stacking. Each card takes 84% of the width (at most 20rem) with the next one peeking, and snaps into place. This shortened the phone page from 19,019px to 16,201px without removing anything. While a row scrolls, it can be reached with Tab and scrolled with the arrow keys, and screen readers announce its name.

## Shape and depth

- **Radius:** small details `--radius-sm` (6px), controls `--radius-md` (10px), cards `--radius-lg` (14px), panels `--radius-xl` (20px).
- **Perspective:** one value, `--perspective` (1200px), for every 3D element.
- **Layers:** `--z-stage` (the WebGL canvas, behind the hero), `--z-raised`, `--z-header`, `--z-skip`.

## Components

- **Header:** sticky at every width, translucent with a blur. Below 72rem the links sit behind a Menu button: three bars that turn into an X, and a panel that drops down. The current section is marked in teal with `aria-current`.
- **Buttons:** keycaps. Primary is teal with a darker teal side; secondary is a dark key. Both are pressed down on `:active`.
- **Text links:** underlined, with padding that makes them 46px tall to tap, even when the text is one line.
- **Project cards:** built from data in `script.js`. A card has a number, title, description, technologies (mono tags), links, an optional lead screenshot and an optional gallery that folds into a `<details>` panel.
- **Filters:** pill buttons with a quiet mono count (muted, not a badge), `aria-pressed`, and a live status line.
- **Achievement standing** (finalist, medal): quiet teal text under the rank, not a badge. The rank is the figure that matters, in the primary text colour, and the scholarship's "1 of 500" matches it.
- **Project grid:** on desktop, six tracks with compact cards taking two (three in a row). The last row never ends in an empty cell: two cards share it, a lone card takes half. On tablets a lone last card spans the row. The cards are counted with `:nth-child(… of .project-card--compact)`, so this holds for every filter; older browsers keep a plain three-column grid.
- **Screenshots:** the large project screenshots and the TechVerse certificate have a 720px copy next to the full one (`srcset` with `sizes` that match the grid), so phones and gallery thumbnails download about a third of the bytes. The originals are unchanged.

## Motion

One curve (`--ease-out` for interface states; the entrances use GSAP's `power3.out`, written in CSS as `--ease-reveal`) and three speeds. Every element has exactly one owner for its motion:

| Who | What | Where it loads |
| --- | --- | --- |
| **GSAP** (`animations.js`) | the hero entrance, the hero parallax and the portrait turning towards the pointer: the moments where a timeline and smooth retargeting (`quickTo`) matter | desktop (64rem+) with motion allowed |
| **CSS keyframes** (`style.css` section 17), started by **`reveal.js`** | the scroll entrances: each section's teal mark draws and its title rises, cards rise in small groups, re-filtered projects settle in | every screen, with motion allowed |
| **`reveal.js`** (plain JavaScript) | when an entrance starts (an IntersectionObserver, so the page is never measured for it), the count-ups for the ranks and the LeetCode total, and the current-section marker in the navigation | every screen |
| **CSS** (`style.css`) | hover, focus, button presses, the menu panel, gallery panels | every screen |
| **Three.js** (`scene.js`) | the hero stage and its camera | desktop with a mouse or trackpad |

Phones and tablets download no animation library: about 31 KB of script in total (`script.js` and `reveal.js`), against 163 KB when GSAP and ScrollTrigger ran on every screen. ScrollTrigger is no longer used: its last job, the hero parallax, is a passive scroll listener feeding the same `quickTo`.

Rules:

- **Purpose first:** every movement shows order (what came first), grouping (which cards belong together) or response (the thing you point at reacts). Nothing loops or moves on its own.
- **Reduced motion:** with `prefers-reduced-motion: reduce`, GSAP is not downloaded, the CSS that hides waiting elements does not apply (it sits inside a `no-preference` query), numbers do not count, the portrait stays still and the 3D stage draws one still frame. Switched on mid-visit, GSAP reverts its tweens through `gsap.matchMedia()` and everything shows at once. The current-section marker still updates, because it is information, not motion.
- **Never stuck hidden:** the hero text is hidden for its entrance only on desktop, and a three-second failsafe shows it if GSAP does not load. Cards are hidden only while the `reveal` class is set, which `reveal.js` removes if the browser has no IntersectionObserver. Anything still waiting when the footer comes into view appears at once.
- **Never out of reach:** waiting cards are only transparent, never `visibility: hidden`, so every link stays in the Tab order. A card whose link gets keyboard focus before it has been scrolled to appears at once.
- **The first screen is never held back:** the portrait (the largest thing on a desktop's first screen) is painted at once and only turns into place. On phones the hero has no entrance at all, so the text is there at the first paint.
- **Numbers never change width:** count-ups hold missing digits with figure spaces, so nothing around them moves.
- **Cheap properties:** only `transform`, `translate`, `opacity` and three registered custom properties (`--tilt-x`, `--tilt-y`, `--mark`, declared with `@property` as non-inherited numbers, so changing one restyles a single element).

## 3D rules

- **The stage loads only where it is worth its cost:**
  - 64rem or wider, with a mouse or trackpad
  - WebGL 2 available
  - the visitor isn't saving data
- **Phones and tablets never download Three.js.** On desktop, it loads after the page has finished loading and the browser is idle.
- **No constant render loop.** A frame is drawn when the size or pointer changes, the camera eases with a time-based curve, and drawing stops once it settles. Nothing is drawn while the hero is off screen.
- **The canvas is transparent.** The floor is a round pool that fades out, so the page colour shows around it and the stage has no edge.
- **The avatar:** my rigged 3D avatar stands on the plinth (`avatar.js`, see `docs/AVATAR.md`). It makes one entrance per visit, about 3 seconds, then stands still: no idle loop. The scene draws only during that entrance and while the head or camera eases after a mouse move. Phones, tablets and browsers without a usable GPU keep the real photo.

## Accessibility

- A skip link, visible focus rings, and meaningful `alt` text on every image.
- Every link and button is at least 44px tall to tap.
- Text contrast meets WCAG AA. The figures are listed in the colour table above.
- The menu works with touch, mouse and keyboard. Escape closes it and returns focus to the button.
- The filter results are announced through a live status line.
- Every interactive element is reachable with Tab, in reading order, with a visible focus ring, and none is hidden under the sticky header (`scroll-padding-top`). Tested by tabbing through the whole page at 375, 768 and 1440px.
- The 3D canvas is `aria-hidden`. It is decoration, and everything it shows is also in the page.

## Libraries

| Library | Decision | Why |
| --- | --- | --- |
| GSAP 3.15 | **used** (vendored, desktop only, about 28 KB gzipped) | The hero timeline, tweens of custom properties, `quickTo` for the pointer tilt and parallax, and `matchMedia` clean-up. Free under GSAP's standard licence. |
| GSAP ScrollTrigger | not used | Once the scroll entrances moved to CSS and an IntersectionObserver, it only drove one parallax, which a passive scroll listener does the same. Measured on a simulated phone, GSAP and ScrollTrigger together cost about 0.4 s of script execution and forced the page's first full layout early. |
| Three.js r187 | **used** (vendored, desktop only, about 195 KB gzipped) | Real light, depth and a camera for the hero stage. Its GLTFLoader add-on (about 38 KB gzipped, in `vendor/three/addons/`) loads the avatar, and only when the page names a model. MIT licence. |
| React + React Three Fiber, drei, @react-three/postprocessing | not used | They need React and a build step. The site is one page of plain HTML; a migration would add weight and no visible gain. |
| Motion (Framer Motion) | not used | Its strongest features (layout animation) are React-only. In plain JavaScript it duplicates what GSAP already does here. |
| Lenis (smooth scroll) | not used | It replaces native scrolling, which hurts phones, keyboard users and in-page links. |
| Post-processing (bloom etc.) | not used | Costly on laptops, and the glow would go against the quiet-chrome direction. |
| Icon library (Lucide) | not used | The page needs only a few arrows, which are text characters. |
| CSS animations + IntersectionObserver | **used** (no library) | The scroll entrances on every screen. They run on the compositor and cost about 3 KB gzipped (`reveal.js`). |

Both libraries are copied into `vendor/` at fixed versions, and the two fonts into `fonts/` (Latin subset, SIL Open Font License), so the site loads nothing from another server, needs no build step and keeps working on GitHub Pages.
