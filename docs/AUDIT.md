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
- **Week 2 upgrade, 9 December 2026** (category filters, Live demo and GitHub buttons): the suite ran again at 375×812, 390×844, 768×1024, 1024×768 and 1440×900, with motion on and with reduced motion: 10 combinations, 580 checks, none failed. It now also checks:
  - the four category filters and their counts (All 7, Java / Spring Boot 2, JavaScript / Frontend 2, Python / AI 3), each with exactly one button marked `is-active` and `aria-pressed`
  - that the HTML holds no project cards
  - that a category with no projects shows the message
  - that a new object in the array adds a card that the right filter finds
  - that GiftGenius shows its Live demo and GitHub buttons
  - that a hostile `github` value is neutralised

  The keyboard sweep found 63 stops at 375 and 71 at 1440 (one filter button fewer than before), all with no problems, and all 18 images load.
- **Ambient light, cursor and hover effects, 9 December 2026:**
  - **Week 2 suite:** ran again at 375×812, 768×1024, 1024×768 and 1440×900, with motion on and off: 456 checks, none failed. That covers overflow, menu, filters, rendering and console.
  - **Effects suite:** 31 checks, all passed.
    - *Desktop (19 checks):*
      - The cursor states for buttons, links, project pictures and text are correct.
      - Nothing in the cursor or light takes pointer events, so a real mouse click through the cursor still applies a filter.
      - A click sends one ripple.
      - Rows revealed together are staggered.
      - Magnetic pull works on a project button re-rendered by a filter, stays at 10px or less, and returns to rest.
      - Pictures tilt and the border light turns on; they settle flat when the pointer leaves.
      - The pointer light takes each section's colours.
      - One `pointermove` listener on the document, and no per-element pointer listeners.
      - No console errors.
    - *Reduced motion (6 checks):* no cursor or pointer light, the orbs are still, the still section light remains, and there is no tilt or magnetic movement.
    - *Touch phone (6 checks):* no cursor after a tap, the tap applies a filter, no overflow, and no stuck hover lift.
  - **Text contrast with the light:**
    - *Method:* all 424 text runs at 1440 were measured against the captured background under them, with the text hidden.
      - Every gallery is open and every image is loaded.
      - The award numerals are at their brighter hover outline.
      - In the hero the worst of six points of the orbs' drift was used.
    - *Result:* all 424 runs meet AA; the lowest is 4.95 : 1 (muted grey on the heatmap card). Before this change one run failed: the Mahindra award line over its outlined "500", at 2.93 : 1 while the card is hovered. The award text now has a soft halo in the card's colour, which keeps the outline off the letters.
    - *Corrected:* a first pass flagged seven runs, but six of them were artefacts of the method:
      - text inside closed galleries kept stale positions;
      - the SVG signature was compared with its own fill (it is teal on the page, 12.6 : 1).
    - *Pointer light:* parked at full strength in its brightest colour, it changes 0 pixels under text on cards (it sits under them) and up to 14 levels on the bare page. With that added, every run on the bare page still meets AA.
  - **Keyboard:** 71 stops at 1440, in the same order as before the change.
  - **Lighthouse:** three paired runs, alternating before and after, on this noisy machine:
    - *Mobile:* median 87 after, 73 before (runs 67/96/87 and 73/70/86).
    - *Desktop:* 95 after, 97 before.
    - *CLS:* 0.008 and 0.002, both far under 0.1.
    - *Other scores:* Accessibility, Best Practices and SEO were 100 in every run.
    - *Scripts:* 3.5 KB larger.

  The differences are within this machine's run-to-run noise.
- **Polish and calmer effects, 9 December 2026** (following the unslop checklist by Damir Sokolovsky, CC BY 4.0):
  - *What changed:*
    - mono labels in sentence case instead of spaced capitals;
    - no full stops on headlines and no italics inside paragraphs;
    - the hero badge pill became a plain role line;
    - filters, chips and tags got small corners instead of pills;
    - a teal square marks the role line and the real GitHub data;
    - the drifting hero orbs, the button gradient and the colour border glow were removed;
    - the tilt dropped to 2° (pictures) and 4° (portrait), the magnetic pull to 4px.
  - *Week 2 suite:* 375, 768, 1024 and 1440, with motion on and reduced, all passed. One 375 reduced-motion run lost its connection to the local server (`ERR_CONNECTION_REFUSED`) and passed on both reruns.
  - *Effects suite:* desktop three times, reduced motion and touch, all passed. It now also checks that no label is in capitals, no headline ends with a full stop, paragraph emphasis is upright, the main buttons have no gradient, the tilt stays within 2° and the pull within 4px.
  - *Keyboard:* 71 stops at 1440 and 63 at 375, unchanged.
  - *Images:* all 18 load.
  - *Contrast:* all 418 text runs meet AA, lowest 4.95 : 1.
- **Dark Calm Teal, 9 December 2026** (a return to the original charcoal and teal identity):
  - *What changed:*
    - the approved palette: `#080B10` page, `#0D121A` band, `#121923` cards, `#18212C` hover, `#35C9AC` accent, `#26343D` borders, `#E8EDF2` and `#9AA6B2` text;
    - the six ambient colours and every coloured section glow were removed;
    - the mouse-following background light was removed;
    - the hero keeps its grid and one faint teal light behind the portrait;
    - the cursor's glow and its violet project-picture ring are now plain teal.
  - *Week 2 suite:* 375, 390, 768, 1024 and 1440, with motion on and reduced, all passed. Its active-filter check had the old teal (`#42E8C5`) written into it; it now accepts the new accent too.
  - *Effects suite:* desktop three times, reduced motion and touch, all passed. It now checks that no background light is made, that no section has a coloured glow, and the exact page, card, border, text and button colours.
  - *Keyboard:* 71 stops at 1440, 63 at 768 and 375.
  - *Images:* all 18 load at 1440 and 375.
  - *Contrast:*
    - 418 text runs at 1440, lowest 5.00 : 1;
    - 468 at 375, lowest 4.97 : 1;
    - none below AA.
- **Week 3: live GitHub repos and dark mode, 9 December 2026:**
  - *What changed:*
    - a "My GitHub repos" section between Projects and Skills, loaded from the GitHub REST API with `fetch` and `async`/`await`, with loading, error, rate-limit, empty and retry states and a language filter;
    - a light theme and a toggle that saves the choice in `localStorage`;
    - the 42 colours that were written into `style.css` became variables, so the theme can switch.
  - *Dark theme unchanged:* full-page captures at 1440, 1024, 768 and 375 (reduced motion, repos section hidden) were compared with the page before Week 3:
    - 0 pixels differ below the header at 1440 and 1024;
    - at 768 and 375 the only difference is the header itself, which a full-page capture draws twice;
    - the header differs because the toggle now ends it.
    - Captures of the same build sometimes differ at 1440 when the italic and bold fonts arrive late; this happened to the old build too, so each comparison was repeated until a clean run.
  - *Header room:* at 1152px there were 134px between the logo and the links. The toggle takes 56px; a "Repos" link would need about 70px more, so it was not added.
  - *Interaction tests:* 41 checks, all passed:
    - dark on a first visit, and already dark in the first frame;
    - the toggle switching to light and saving it;
    - light kept after a refresh, already light in the first frame (no flash);
    - back to dark;
    - Enter and Space on the toggle;
    - blocked storage;
    - one API request per page view;
    - 6 of 19 repositories with the loading message removed;
    - the profile README repository left out;
    - sorting by stars, then last update;
    - the card fields;
    - the language filter (Python, "Not set", options built from unique values);
    - Show all and Show fewer;
    - Tab reaching the cards, with a focus ring;
    - "Loading..." before the data and gone after;
    - four failures (no connection, the hourly limit, HTTP 500, a reply that is not JSON), each with a readable message, Try again and a GitHub link;
    - Try again while still failing, then after recovery;
    - the empty state;
    - escaping of names, descriptions, languages and an unsafe URL;
    - on a phone, the toggle beside the open menu;
    - no console errors.
  - *GitHub API:* the tests answered it from a saved copy of its real reply, so they would not spend the 60-an-hour limit; one load against the live API showed the same 19 repositories with no console errors.
  - *Week 2 suite:* 375, 390, 768, 1024 and 1440, with motion on and reduced, all passed. The first run found the repository name links 25px tall on phones (the whole card was clickable, but the link itself was small); they are now 44px.
  - *Effects suite:* desktop, reduced motion and touch, all passed, including the exact dark palette.
  - *Keyboard:*
    - 80 stops at 1440, 72 at 768 and 375 (9 new: the toggle, the language dropdown, six cards and Show all);
    - the first sweep found no focus ring on the card links, so the ring is now drawn on the link's own overlay around the card;
    - the sweep sometimes reports the heatmap's "Full year" button as off screen; the build before Week 3 shows the same on this machine, and a repeat run at 1440 showed no problems.
  - *Images:* all 18 load at 1440 and 375 (one run where the local server refused the logo was repeated).
  - *Contrast:*

    | Theme | Width | Text runs | Lowest |
    | --- | --- | --- | --- |
    | Dark | 1440 | 483 | 5.00 : 1 |
    | Dark | 375 | 540 | 4.97 : 1 |
    | Light | 1440 | 483 | 4.60 : 1, the teal timeline chips |
    | Light | 375 | 540 | 4.60 : 1 |
    | Error state, dark | 1440 | 428 | 5.00 : 1 |
    | Error state, light | 1440 | 428 | 4.60 : 1 |

    None is below AA.
  - *Not run for Week 3:* Lighthouse.
- **Keyboard:** Tab through the whole page, with 64 stops at 375 and 768 and 72 at 1440 (with motion, and with reduced motion at 1440). Every stop has a visible focus ring, is not under the sticky header and is fully opaque when focused. The long jump from the hero to the heatmap scrolls smoothly, so the sweep waits 0.9 s per stop.
- **Fallback:** with `motion.js` blocked, everything that waits for an entrance appears 2.5 seconds after the page has loaded, and scrolling is not locked by the opening sequence.
- **Opening sequence:** plays once per visit (`sessionStorage`), never with reduced motion; tabbing during it skips straight to the page.

## Isometric studio, 10–11 December 2026

The hero became an isometric desk (monitor, laptop, terminal, two result panels), and every section moved to the same box language. No library was added: CSS 3D transforms and the existing `motion.js`. Tested against a copy of the Week 3 working tree (served on another port) as "before".

### Lighthouse (paired, alternating, 13.7.0, simulated throttling)

This machine was slow and uneven: the CPU benchmark index ranged from 154 to 318 (about 1000 is normal). Two rounds were run. Between them the hero's first-screen entrance was moved from script to CSS animations that start at first paint.

| Round | Preset | Build | Performance (each run) | LCP (median) | TBT (each run) |
| --- | --- | --- | --- | --- | --- |
| 1 | Mobile | before | 71/66/75 | 2.35 s | median 1.41 s |
| 1 | Mobile | studio | 49/52/62 | 4.22 s | median 1.69 s |
| 1 | Desktop | before | 72/95/97 | 0.70 s | median 142 ms |
| 1 | Desktop | studio | 94/82/89 | 1.23 s | median 232 ms |
| 2 | Mobile | before | 43/66/52 | 5.00 s | 1.47/0.87/1.29 s |
| 2 | Mobile | studio | 59/58/71 | 2.75 s | 3.70/3.39/1.54 s |
| 2 | Desktop | before | 94/92/96 | 0.82 s | 87/119/135 ms |
| 2 | Desktop | studio | 71/81 (third run failed to start) | 0.65 s | 869/392 ms |

Every run scored 100 for Accessibility, Best Practices and SEO. CSS and JS grew from 139 KB to 154 KB (uncompressed, local server).

- **LCP** is now the hero name. Round 2 moved it from the hero paragraph (4.22 s) to the name (2.75 s on mobile).
- **TBT is higher for the studio in both rounds**, mostly in Lighthouse's "other" main-thread category (about 2.9 s before, 5.6 s for the studio, on the 4× slower phone). Traces of throttled phone loads also showed multi-second layout tasks in the *before* build on some runs, so the size of the gap is uncertain on this machine; the direction is not. The cause was not isolated. A PageSpeed Insights run on the live site after the push would settle it.

### Behaviour tests

- *Week 2 suite:* 375, 390, 768, 1024 and 1440, motion on and reduced, 10 of 10 passed with no console errors (final run, after the last change).
- *Week 3 interactions* (GitHub API mocked with the saved real reply): 41 passed, 0 failed.
- *Effects:* desktop, reduced motion and touch all passed. The card tilt limit in the test was raised from 2° to 3°, as designed. The first final run found keys rising 2px on hover with reduced motion; the hover lift now needs `prefers-reduced-motion: no-preference`, and the rerun passed.
- *Studio checks:* the entrance plays once per visit with a Skip intro button; Skip, Escape, scrolling and the 2.6 s timer each end it; later pages of the visit skip it; reduced motion shows the finished desk with the terminal fully typed; the terminal's LeetCode count is filled by `data-sync` (the data tool updated all four counts in a test copy); studio tilt stays within 4°; no horizontal overflow at 1440, 1024, 768, 390 and 375 in both themes; all 18 images load; scrolling frames median 33.3 ms, p95 33.5 ms (headless runs at about 30 fps).
- *Keyboard:* the only flag at 1440, 768 and 375 is a heatmap range button reported "off screen", the sweep timing quirk seen on earlier builds.
- *Contrast* (marquee and floating panels paused during capture, so text is not sampled against a moving background):

  | Theme | Width | Text runs | Lowest |
  | --- | --- | --- | --- |
  | Dark | 1440 | 487 | 5.00 : 1 |
  | Dark | 768 | 495 | 5.16 : 1 |
  | Dark | 375 | 549 | 5.03 : 1 |
  | Light | 1440 | 488 | 4.82 : 1 |
  | Light | 375 | 549 | 4.76 : 1 |
  | Error state, dark | 1440 | 432 | 5.00 : 1 |
  | Error state, light | 1440 | 433 | 4.82 : 1 |

  None is below AA. The terminal and monitor text measure 9.5 : 1 (text), 5.4 : 1 (muted) and 9.2 : 1 (teal) on `#0B1016`.

## Unslop polish, 11 December 2026

A polish pass with the unslop checklist (by Damir Sokolovsky, CC BY 4.0) on top of the studio:

- **Desk scene rebuilt** as a lit, furnished desk (walnut top, steel legs, lamp, editor on the monitor, keyboard, mouse, laptop, books, mug, notebook, sticky note, cable). The two floating award cards, the floor grid, the hero grid and the scroll-driven sink are gone; the terminal is the one window.
- **No loops:** the result panels' drift, the scroll cue, the marquee (now a still row) and the seven project-drawing loops (each now plays once when first seen and stops on a meaningful frame). Only the repos loading indicator repeats, while loading.
- **No glows or washes:** the teal wash behind the hero and the heatmap, the pointer lights on skill panels and award cards, the portrait sheen and the outlined ghost numbers on the award cards.
- **Type:** section and contact headlines in one colour, no italic (italic stays on the surname in the hero); one label row above the name; heatmap month and weekday labels raised from 10px to 11px; the portrait caption shortened to one line.

Results (final run after every change):

- *Week 2 suite:* 10 of 10 passed (375, 390, 768, 1024, 1440; motion on and reduced), no console errors.
- *Week 3 interactions:* 41 passed, 0 failed.
- *Effects:* desktop, reduced motion and touch all passed.
- *Studio checks:* all passed. The reduced-motion check now looks for any repeating animation in the studio and the results row instead of the removed panels. Scroll frames median 16.7 ms, p95 17.0 ms.
- *Keyboard:* the only flag at 1440, 768 and 375 is a heatmap range button reported "off screen", the known sweep timing quirk.
- *Contrast:* dark 1440, 491 runs, lowest 5.38 : 1; dark 375, 557 runs, lowest 5.16 : 1; light 1440, 491 runs, lowest 4.82 : 1; light 375, 557 runs, lowest 4.86 : 1. None below AA.
- *Not run for this pass:* Lighthouse.

## Static audit (1440, with every gallery and certificate open)

- **Structure:** one `h1`, no skipped heading levels, no duplicate ids, no ARIA reference to a missing id.
- **Images:** all 18 load, each with `alt`, `width` and `height`.
- **Links:** every link that opens a new tab has `rel="noopener"` and says so to screen readers.
- **Contrast:** text roles measure 17.6, 8.9 and 5.9 : 1 on the page (16.1, 8.1 and 5.4 on cards); dark text on teal 12.6 : 1.
- **No failed requests.**

## Not tested

- Real phones and tablets: all mobile results come from Chrome's device emulation.
- Screen readers: the accessibility tree was checked, but no screen reader was run.
- Safari and Firefox, including the studio's 3D. It uses `transform-style: preserve-3d`, the individual `translate`/`rotate`/`scale` properties (Safari 14.1+, Firefox 72+) and `@property` for the key edges (Safari 16.4+, Firefox 128+). The desk sinking on scroll uses `animation-timeline: view()`, which only Chromium supports today; elsewhere the desk simply stays put.
- External links were not re-checked in this audit (they are unchanged from the previous one).
- The live site is checked after the push.
- Light theme and the repos section in Safari and Firefox. The theme itself needs no new CSS feature; `:has()` (Safari 15.4+, Firefox 121+) only keeps the page edges in step with the theme.
- Lighthouse on the live site after the studio redesign; the local runs above are noisy.

## Professional QA audit, 11 December 2026

A full-page audit at 1440 and 390 (dark and light), with DOM checks for duplicate ids, broken images, unnamed controls, dead anchors, clipped text, overlaps and horizontal overflow.

Found and fixed:

- **Footer signature invisible.** The unslop pass deleted the `fade-in`, `sign`, `sign-fill`, `cell-in` and `scan` keyframes together with the marquee; the signature stayed at its hidden stroke offset and the heatmap cells lost their entrance. Restored. A script now checks that every animation name has keyframes: none missing.
- **Double lines on every card and button.** The slab and key edges were drawn with two stacked box-shadows (`--e`), the header had a second line when scrolled, the portrait and project pictures had extra rings. All removed: cards have one hairline border and one soft shadow; buttons are flat. `@property --e` is gone.
- **Results row wrapping messily, with the scroll cue on top of it.** Both removed; the numbers row under the hero already shows the same results.
- **Principle titles out of line, numerals in two colours.** The cards are now one column each with the numeral, title and text in the same order, in a 2-column grid at 48rem and 4 at 72rem.
- **Contact:** the 8.5rem headline (three lines, a full screen on phones) is now at most 5.5rem; the email button no longer breaks mid-address on phones; the console box was removed; LeetCode and HackerRank were added to the profile cards and the CV moved into the action row, so the four cards fill one row.
- **Skills not matching the CV.** Rebuilt from the CV and public repositories: Spring Security, Spring Data JPA, JUnit, Maven, Docker, GitHub Actions, Vercel, Railway and GitHub Pages added; "Currently learning" now says Microservices and the wider Spring ecosystem, as the CV does. Eight equal panels replace the uneven grid.
- **Only 6 of 19 repositories shown.** Every public repository now shows; the language filter stays; the show-more toggle was removed.
- **Unneeded code removed:** the results row and scroll cue (HTML and CSS), the unused hero eyebrow styles, the pointer-light code on skill panels and award cards (and its `--px/--py/--sx/--sy` variables), the plinth and console styles, `.repos__more`, the slab and key edge system, and the unused `fade-in` keyframes.
- **Checked and not a bug:** the overlap flagged at 390 between gallery items and project text is the closed `<details>` gallery, whose items keep a layout box but are never drawn; the keyboard sweep's "off screen" note on "Full year" is the sweep measuring before the smooth scroll ends (none with a 1.2 s settle).

Results (final run after every change):

- *Week 2 suite:* 375, 390, 768, 1024 and 1440, motion on and reduced: 64 checks at 375, 390 and 768, 62 at 1024, 46 at 1440 (the hamburger checks do not apply there), none failed.
- *Week 3 interactions:* 40 passed, 0 failed (updated for every repository shown).
- *Effects:* desktop, reduced motion and touch all passed.
- *Studio checks:* all passed; no horizontal overflow at 1440, 1024, 768, 390 or 375 in either theme; 18 of 18 images load; scroll frames median 16.7 ms, p95 17 ms.
- *Keyboard:* 111 stops at 1440, 104 at 768 and 390, none with a problem.
- *Contrast:* every visible text run passes AA. Lowest: dark 5.16 : 1, light 4.82 : 1. The analyser also listed three runs under 4.5 : 1 in the dark 375 capture; they are lines 4 and 5 of repository descriptions that the card cuts off at three lines, so they are never drawn.
- *DOM audit:* no console errors, no duplicate ids, no broken images, no dead anchors, no overflow.
- *Not run for this pass:* Lighthouse.

## Studio, part two, 11 December 2026

Added: the isometric room around the desk, a boot screen (once per visit), the results band and scroll cue (rebuilt on one line, pausing under the pointer, on focus, off screen and with reduced motion), principles as taped notes, education as a student ID card, weighted interests, a core-stack row, and a screenshot viewer with a full-size dialog in place of the folded galleries.

Found and fixed while building it:

- On phones a new studio rule fixed the studio's height and overrode the rule that places the terminal below the desk, so the terminal overlapped the room. Fixed: the room sits above, the terminal below.
- On phones the results band came before the room (an older rule reorders the picture). The band is now always last in the hero.
- The boot screen's percentage stayed at 0%: the registered counter property did not inherit into `::after`. Fixed with `inherits: true`.
- On desktop the hero ran 39px past a 900px screen and then stopped 72px short of it. The old bottom padding (kept for the removed scroll cue) was trimmed, and the hero fills the screen, so the band sits on the bottom edge.

Results (final run after every change):

- *Week 2 suite:* 375, 390 and 768: 66 checks; 1024: 64; 1440: 48 with motion, 46 reduced; none failed. The gallery checks were replaced by viewer checks: the GENI AI link targets its viewer; a thumbnail and the arrow keys choose a screenshot with roving focus; the full-size view opens with focus on Close and returns it to the picture; no overflow. One run at 1440 reduced failed on a font request (`ERR_NO_BUFFER_SPACE`, a local socket error) and passed on rerun.
- *Week 3 interactions:* 40 passed, 0 failed.
- *Effects:* desktop, reduced motion and touch all passed. The tilt and cursor checks now use the drawn project pictures, because the screenshot viewer has controls and does not tilt.
- *Studio checks:* all passed; 21 of 21 images load; scroll frames median 16.7 ms, p95 17.1 ms; the entrance (boot screen, then the build) ends by itself within 5 s. The overflow check ignores the band and the thumbnail row, which are clipped inside their own boxes (the page's scroll width equals the screen at every width).
- *Keyboard:* 118 stops at 1440, 110 at 768 and 390, none with a problem.
- *Contrast:* light 1440 and 375, lowest 4.82 : 1, none below AA. Dark: every visible run passes; the analyser listed band items (the row moves between measuring and capturing, so it sampled the teal markers) and the clipped fourth and fifth lines of repository descriptions.
- *Not run for this pass:* Lighthouse. The boot screen adds 1.6 s on the first page of a visit only; check PageSpeed Insights after it is live.

## Certificate, badges and contact cards, 11 December 2026

- Added the HackerRank Java (Basic) skill certificate (earned 27 May 2026, ID 144BCD62A35F) to Certificates, with the image and a Verify link; the link was checked and resolves to the HackerRank skill-certificate page.
- Added the HackerRank skill badges (Java, 5 stars, gold; SQL, 3 stars, silver) to the HackerRank profile card, the results band and the core keys.
- LeetCode now reads 750+ (from the owner, 11 December 2026) everywhere; `data/profile.json` holds 750 and the sync writes it.
- Contact cards: the LeetCode handle wrapped onto two lines and its card was taller than the others. Every card now fills its row, handles never break, and with four in a row the icon sits above the label.
- The ID card was redesigned: accent header band, labelled programme and board, results, barcode.
- The CV (`files/Shubham-Bhavar-Resume.pdf`) was rebuilt from its source with 750+, the certificate and both badges; still one page.

## Week 4: contact form, accessibility and interactive parts, 25 December 2026

Added: the contact form, the role check, the live terminal, the controls on the studio's objects and the pause button for the highlights.

Found and fixed while testing:

- "Spring Boot" in a job description also counted as "Spring Framework", which made a match look one skill better than it was.
- "C" matched in "Series C" and "Vitamin C". It now needs the shape of a list or the word "language" or "programming" beside it, and "20 years ago" no longer counts as experience.
- The role check's project links pointed at the wrong anchors, and the terminal's `open` command fell back to the Projects heading.
- The controls on the studio sat up to 15px from their objects, because they were measured while the hero was still growing into place.
- The taller terminal covered the desk; the room now sits higher. The terminal's drawn bottom edge read as a double line and is gone.

Results (headless Chrome, on a local server):

- *Contact form:* all passed: empty form, five wrong email formats, 19 and 20 characters, a message of spaces, errors clearing as they are corrected, text kept after an error, the reset after success, and Formspree success and failure **with a stand-in for its server**. The real Formspree service was not tested: no form ID is set.
- *Role check:* all passed: every skill has a pattern, and every link has a target; 19 matching cases, among them Java and JavaScript, React and React Native, SQL and MySQL, C and C++; pasted HTML stays text.
- *Terminal and studio:* all passed: 16 commands, history, theme, every object's destination, the lamp and the pause button.
- *Keyboard only, both themes:* every control is reached, there is no trap, every stop shows its focus, and the form can be sent without a mouse.
- *axe-core, form errors showing:* 53 rules passed and no violations, at 1440 and 390, in both themes.
- *Layout:* no sideways scrolling at 320, 390, 768, 1024 and 1440. Field edges are at least 3.4 : 1. The smallest gap between two studio controls is 27px, at 320.
- *Lighthouse 12.8.2:* Accessibility, Best Practices and SEO are 100 on mobile and desktop. Performance on mobile is 86, 86 and 92, against 88, 94 and 91 for the version before (three alternating runs each); desktop is 96. The new parts cost about 0.3 s of the largest paint and some layout time, although their setup now waits until the browser is idle. The computer was short of memory, so check PageSpeed Insights once this is live.
- *Not tested:* a real phone, a real screen reader, Safari and Firefox.

## Landing page, 25 December 2026

Changed: the opening is now the studio itself (dark, then its lamp comes on) in place of a loading screen; the room is larger and lit in the dark theme; the portrait and "Looking for a software development internship" lead the hero; on phones the studio is on the first screen, with both buttons at 390 x 844; sharing the link shows a card.

Found and fixed while testing:

- At 1024 "Shubham" lost its last letter, because the name was wider than its column.
- At 320 the student ID card was 8px wider than the screen. The earlier overflow check missed it: it compared with `innerWidth`, which grows with the content on phones. It now compares with the real width.
- The opening's dark moment was counted from the start of loading; it now starts with the first frame.
- Links to a section could stop about 678px short: the role check fills in its sample 0.8 s after loading and the live repositories arrive later still, and both make the page taller above the target. The sample is now filled in before a jump, and a jump is repeated if the page grows within 5 seconds and nobody has scrolled.
- The whole page was laid out before the opening could start. Sections below the first screen now wait (`content-visibility`), then are laid out one at a time.
- The dark room is one brightness filter; changing every colour redrew the whole room at each flicker.
- At 375px the two buttons did not fit on one row.

Results:

- *Opening:* plays once per visit; a key and scrolling both end it at once with everything in place; the second page view and reduced motion have none.
- *Form, role check, terminal, keyboard (both themes):* all passed again.
- *axe-core:* no violations at 390 and 1440 in both themes.
- *Overflow:* 0px at 320, 360, 390, 768, 820, 1024, 1180, 1280, 1440 and 1920, and the name fits at each.
- *Links:* all seven menu links, and opening `#about`, `#skills` and `#contact` directly, land in place at 390 and 1440, also when GitHub answers 1.5 s late.
- *Lighthouse:* Accessibility, Best Practices and SEO 100 on mobile and desktop. (Later runs show Best Practices 96, only because the tests had used up GitHub's hourly limit for this address.)
- *Speed:* the page's own processor time on a phone-size screen, old and new in turns: about 1,268 ms before and 685 ms after in the first 1.6 s; 2,252 ms and 1,876 ms after 5.2 s.
- *Not settled:* the Lighthouse performance score. On this computer it was lower than before on desktop (66 to 80, before 94 to 97) and mixed on mobile. Lighthouse starts a new browser each time, and the first 3D drawing in a new browser includes a one-time graphics setup, which now falls in the first second. In a browser already running, the new page blocked less than the old one (median 80 ms, before 180 ms). Another program was also using most of the processor during the last runs. Check PageSpeed Insights once it is live.

## 3D desk and section objects, 26 December 2026

Changed: the drawn isometric room is replaced by a 3D illustration of me at my desk, cut out of its wall so it stands on the page colour in both themes; five 3D tiles and four rings on the desk are its controls; the terminal opens from its tile; each section has one 3D object that turns as the page scrolls; cards swing up once and lean to the mouse. About 500 lines of CSS for the old room are gone.

Found and fixed while testing:

- The desk ran behind the introduction. It now starts where the text ends, at every width from 1024.
- Tile labels lay on the laptop, and the left tiles were cut off on phones.
- On tablets the scene collapsed to nothing (it had no width of its own there).
- Cards waiting to swing in were tilted towards the viewer and reached up to 140px past the screen. They now lie back.
- On laptops 768px tall the desk was cut by the fold; the whole first screen now fits.
- The envelope in Contact was invisible (`display: inline`).
- Between 390 and 767px the tiles or their names touched each other or the name. A new check compares every tile with the text and with the other tiles at 22 widths from 320 to 2560; it finds nothing now.

Results:

- *Opening, terminal and desk controls, form, role check, keyboard (both themes), menu links, direct links (desktop and phone, also with a slow GitHub):* all passed.
- *axe-core:* no violations at 390 and 1440 in both themes. *Overflow:* 0px at ten widths from 320 to 1920.
- *Lighthouse (one local run each):* Accessibility and SEO 100; Best Practices 96, only because the tests had used up GitHub's hourly limit; performance 82 on desktop and 70 on mobile. Largest paint 0.6 s and 2.9 s, layout shift 0.039 and 0.
- *Speed:* processor time, old and new in turns: medians 682 ms before and 821 ms after in the first 1.6 s; 2,001 ms and 1,776 ms after 5.2 s.
- *Not tested:* a real phone, a real screen reader, Safari and Firefox.

## New opening and a cleaner first screen, 27 December 2026

Changed: the opening builds the desk from real GitHub contributions (`opening.js`); the photo and the longer role text left the hero; the scroll cue is vertical; the pause button is gone; eight main repositories are shown, with a button for the rest.

- *Found and fixed:* the terminal's `whoami` read its answer from the removed line and failed.
- *Opening:* plays once; a key, a scroll and a tap in mid-flight end it at once. Without WebGL, without the data file and with the script blocked, the desk still appears.
- *Terminal, form, role check, keyboard (both themes), menu and direct links:* all passed. *axe-core:* no violations at 390 and 1440 in both themes. *Overflow:* 0px at ten widths; tiles clear of the text at 22 widths.
- *Known limit:* the highlights row has no visible pause control any more. Mouse and keyboard users can stop it; on a touch screen it stops only with reduced motion.

## Real project pictures, 27 December 2026

The five simple drawings after GENI AI are gone. ScamShield AI, Axon AI and this portfolio have real screenshots in the viewer; Buy or Wait and DSA show real output.

- *Source of the figures:* the forecast is request_44 of the contest data run through the published code; the answer matches the published `output.csv`. The Java file and the counts (318, 269, 62) come from the public repository.
- *Screenshots:* all 23 open in the viewer and full size, each with its own caption and alt text, at 1440 and 360.
- *axe-core:* no violations at 390 and 1440 in both themes. *Overflow:* 0px at ten widths. The other suites passed again.

## The SB logo opening, 27 December 2026

The cubes are gone. The opening is now the SB logo: written, turned in 3D and landed on the laptop.

- *Opening:* plays once per visit and starts about 0.5 s after the page opens (local server). A key, a scroll and a tap in mid-flight end it at once. With the script blocked, and in a window too short to show the laptop, the desk still appears.
- *Terminal, form, keyboard, links, fit, screenshots, axe-core and overflow:* all passed again.

## Final polish, 27 December 2026

- *About:* the ID card was tilted, its barcode was decoration and its text was slightly soft. It is now a sharp 3D card with a real barcode and a QR code on the back. The cloud of interest pills became three points with proof.
- *Skills:* eight boxes with empty bottoms became one table.
- *Achievements:* rendered silver and bronze medals; HackerRank now says 1 silver and 2 bronze.
- *Repositories:* when the GitHub API fails, the last saved list is shown under the message.
- *Contact:* my profile links fill the column beside the form. *Certificates* show a small picture.
- *Phones:* core stack in two columns, five proofs first in the role check, less padding.
- *Data:* the GitHub snapshot is from 27 December 2026.

## Full audit, 27 December 2026

- *Phone speed:* the opening drew 20 stacked logos and the role check result was built during it. Phones now stack 10 (it looks the same), and the result is built one screen before it is reached.
- *Phone desk:* the tiles stood at uneven heights and "Role check" touched the character's hair. They are now two straight rows, checked at 360, 390 and 430px.
- *Activity:* the calendar filled only part of its card; its squares now grow with the space. "Hover or focus a day" became "Pick a day", which is also true on a touch screen.
- *Projects:* the intro said all code can be opened, but GENI AI's is private; corrected. The bands around its dark screenshot now have the colour of the app.
- *Contact:* on phones the envelope stands above the label, like the objects of all other sections.
- *Code:* two unused icons removed; early connection to the GitHub API; the medium weight of IBM Plex Mono is preloaded, because the desk moved slightly (layout shift 0.037, one run in several) when it arrived late.
- *Checked:* every link answered, no duplicate ids, no missing files; opening, fallback, terminal, form, role check, keyboard (both themes), menu and direct links, screenshots, axe-core and overflow all passed.
- *Lighthouse:* local server without compression. Phone performance 49 before (one run), 79 to 82 after (three runs); blocking time 1,710 ms before, 360 to 390 ms after; largest paint 5.7 s before, 3.3 to 3.5 s after. Desktop performance 97 before, 91 to 99 after (four runs). Accessibility and SEO 100; Best Practices 100 in the first run, 96 in the last because the tests had used up GitHub's hourly limit.
- *Unused files, kept:* `images/profile.jpg` and the full-size TechVerse certificate picture.
- *Not tested:* a real phone, a real screen reader, Safari and Firefox.

## Case studies and large movements, 28 December 2026

Added: a case study for each of the 7 projects, the circle between sections, the hero zoom, the water and portrait in About, and achievement cards that turn over. No dependency added.

- *Problems found while testing, and fixed:* the zoomed desk widened the page; menu links kept gliding under the circle and landed late; the phone menu stayed open after a tap on the logo; with reduced motion a turned card lost the keyboard focus, and Back from a second case study returned to the wrong project.
- *Speed:* a case study first started to move 780 ms after the click on this laptop; now 320 to 480 ms. Two causes: variables on `<html>` that restyled the whole page (173 ms), and 371 finished animations in the activity calendar. The second one also slowed every other dialog.
- *Lighthouse, phone, local server with compression (two runs each, alternating):* performance 76 and 81 before, 79 and 80 after; accessibility 100, best practices 96 and SEO 100 before and after; layout shift 0.
- *Behaviour (own suite, headless Chrome):* all 7 case studies opened, checked and closed at 390, 820 and 1440px, with and without reduced motion; Back, Forward, reload and direct addresses; menu links at 390, 1366x640 and 1440; the cards by keyboard and tap; a browser without View Transitions. All passed, as did the earlier suites.
- *axe-core:* no violations on the page with the cards turned, and in two case studies, at 390 and 1440px in both themes.
- *Not tested:* a real phone, a real screen reader, Safari and Firefox.

## Security and other browsers, 28 December 2026

The case studies were then tested in Firefox 162 and WebKit 27.2 (Safari's engine, not Safari itself). Fixed: WebKit crashed when a case study closed, and Firefox could shift the page 4px sideways with reduced motion. Security fixes, results and what is not tested: [SECURITY_DEPLOYMENT_REPORT.md](../SECURITY_DEPLOYMENT_REPORT.md).

## Design pass and real 3D objects, 31 December 2026

New: the first project stands on a rendered laptop, the five core skills are keys that go down, the principles are written on paper, a tool tote beside Skills, and every 3D object was rendered again on a polished surface. No dependency added.

- *Found and fixed, also in the live version before this pass:* WebKit showed the back of the ID card, mirrored, instead of the front; WebKit laid the page out 31px too wide on phones; without JavaScript the header had no background over text and the activity calendar was an empty box; a printed page ended with a heading alone.
- *Found and fixed in the new parts:* shadows of the laptop and the notes made the page wider than the screen at 820 and 1024px; code words on the paper were too pale; the text of the keys was squeezed on tablets.
- *Behaviour (own suites, headless Chrome):* case studies, history, menu links, turning cards, opening, terminal, form, role check, keyboard, direct links, screenshots, fallbacks, CSP and injection checks, and a new suite for the keys and the laptop. All passed.
- *Other browsers:* Firefox 162 and Edge 159 at 1440px, Firefox and WebKit 27.2 at 390px, WebKit at 820 and 1440px, Firefox and WebKit with reduced motion. All passed. WebKit is Safari's engine, not Safari itself.
- *Sizes:* 14 between 320 and 1920px, in the dark or the light theme: no sideways scroll, no overlap, no cut text.
- *axe-core:* no violations at 390 and 1440px in both themes.
- *Lighthouse, phone, local server with compression (six runs each, alternating, on a busy computer):* performance 72 to 88 before (median 74.5), 65 to 80 after (median 69.5). Accessibility 97 before, 100 after; best practices 96 and SEO 100 both times; layout shift 0. The work of the main thread in the first nine seconds was the same (9.4 s before, 9.2 s after, slowed four times). The first load is 73 kB larger: the new tiles, the parcel and one font weight.
- *Best practices 96:* GitHub refused the repository request, because the tests had used up its hourly limit. The saved list is shown then.
- *Not tested:* a real iPhone, Safari itself, a real screen reader.

## Four sizes, 8-point grid, light and glass, 31 December 2026

- *Text sizes:* 14 different ones on desktop and 15 on a phone before; now four (14, 16, 22–28, 40–72px), apart from the hero name, the ID card and texts inside pictures.
- *Spacing:* 51% of the values were on the 8-point grid, now 71%; another 23% are half steps (4, 12, 20).
- *Hierarchy:* one display heading per section; "GiftGenius" and the profile numbers no longer have the size of a heading.
- *Contrast on the new light:* the background was captured under every visible line of text (461 at 1440px, 300 at 390px, both themes). Lowest 4.8 : 1 on desktop, all above AA.
- *Tests after the change:* 27 suites in headless Chrome; Firefox, WebKit and Edge at 1440px, WebKit at 390px; eight sizes from 320 to 1280px; axe-core at 390 and 1440px in both themes; print and high contrast. All passed. Lighthouse was not run again.

## Recruiter redesign, seven 3D rules and Sea Glass, 1 January 2027

New: what I am in three lines in the hero, one GiftGenius order followed through the server with lines from its public code, skills marked by how far I can prove them, one LeetCode solution that runs step by step, and links to my coding profiles. Every 3D object was rendered again under one light with the seven rules in the design system. The light theme got its own ground. No dependency added.

- *Removed:* two GiftGenius screenshots with made-up store figures (customers, ratings).
- *Found and fixed:* the new hero lines covered the lamp's switch; the hero text touched the desk at some sizes; the light around the objects had grain, two hues and a visible edge; Projects showed a faint line where it slides over the desk.
- *Light around the objects:* nine pictures of about 7 KB used as masks, 60 KB together; the lamp's cone is 11 KB.
- *Sizes:* 320, 375, 768, 1024 and 1440px: sections reachable, links and buttons, no sideways scroll, keyboard and focus, no console errors, no missing files. 50 to 53 checks per run, 9 runs in Edge, Firefox and WebKit, one of them with reduced motion. All passed.
- *Behaviour:* 27 suite runs (desk, terminal, form, role check, keys, case studies, history, menu links, turning cards, direct links, fallbacks, CSP, injection) passed. The dust settles by itself, stays still with reduced motion, and goes out with the lamp (46 checks per theme).
- *Hero:* no text touches the desk at 25 window sizes; the tile labels are clear from 320 to 1920px.
- *Contrast:* the background was captured under every visible line of text, 2,314 in all (1440 and 390px, both themes). Lowest 4.8 : 1 in dark and 5.1 : 1 in light.
- *axe-core:* no violations at 390 and 1440px in both themes. Print and Windows high contrast: no errors.
- *Not tested:* a real iPhone, Safari itself, a real screen reader. Lighthouse was not run again.

## Shorter page and studio light, 1 January 2027

Asked for after seeing the page in a real window: less to read, the same design, and studio light in the hero. No dependency added.

- *Two faults that my earlier tests had missed:* in a low window (a laptop at 150%, about 1223 x 586) the first line of the hero went under the header and the links went under the results line; and two project cards side by side had different heights. The tests only compared the hero text with the desk, and no window was that low. Both are checked now.
- *Hero:* the row is never lower than its text, and below 672px of height it uses smaller steps. "Role check" no longer touches the hair: the tiles stand a little further left.
- *Less text:* each fact stands in one place. Three projects first ("Show all 7 projects" adds the rest, and so does any link to one of them), one sentence per project, the long skills list behind "All my skills", one line per milestone and certificate, two coding profiles. The details are in the case studies. About 2,480 words became 1,660; the page went from 23 to about 18 screens at 1280 x 800, and from 35 to about 24 on a phone.
- *Project cards:* the two drawn sheets have the 16:10 of a screenshot, so pictures, captions and titles of a row line up.
- *Studio light:* key from the front left, a thin light from behind, and a lit wall that fades into the page. The first two are in the desk pictures, the third is one CSS gradient. His face and the scene are unchanged; only the light is.
- *Case studies:* the custom pointer was invisible in them and in the full-size pictures. An open dialog lies above the whole page, and the pointer was left underneath. It moves into the open dialog now. Enter opens the next case study.
- *The living desk (`desk.js`, new):* he types, runs his code, a cube flies into a tile, the tile moves and he looks at it; the coffee steams; he looks at the pointer. His body leans and nods. After every other program a light rises behind him while he looks at the visitor. The first version only had small movements of his own and was too quiet. It stops with the lamp, out of sight, behind a case study and on a browser that cannot keep up; reduced motion loads none of it.
- *His words and the cards, on phones:* when a phone was turned (or a window made smaller) while he typed, the whole line of code was written in the large type of the answer and ran off the page; on a phone on its side it crossed the tiles; and an open terminal cut the words behind it. He now starts again with a word that fits, and the wall and the tile names wait while the terminal is open. Names of tiles also stay apart on large phones and with larger text.
- *A flaw in the dark picture:* a faint line crossed his fingers, where the laptop had once been darkened. It is gone.
- *Forecast chart:* two of its labels touched a line at some sizes; they stay clear at 21 widths from 320 to 1920px.
- *Hero:* 124 checks at 26 window sizes, from 320 x 640 to 2560 x 1300 and down to 540px of height: text clear of the header and the results line, tile labels clear of him and of each other, the wall light without an edge, labels at least 5.6 : 1 on it. All passed.
- *Case studies:* 25 checks with a real mouse and keys. Edge and WebKit passed all 25. In Firefox and WebKit the trailing ring was sometimes measured before it had arrived; the test now waits for it, and all 25 pass in the three engines.
- *Suites:* 47 runs in Edge, Firefox and WebKit. 42 passed at once; the PC went to sleep during four, which passed when repeated, and one measured a turning object too early, and passed once it waited for it to stand still.
- *Living desk:* 37 checks on a computer and 33 on a phone size (typing letter by letter, true answers on the wall, breathing, blinking, lean, nod, the light behind him, cube, tiles, lamp, scrolling away, case study, theme, reduced motion). Edge passes at 390, 845 and 1223px. Firefox draws him more slowly (about 20 pictures a second on the busy test PC); in two full runs there he took his planned rest partway. In the WebKit test browser this PC draws too slowly, so he comes to rest there, as intended; how a real Mac or iPhone copes is not known. His hair stays clear of the tile labels at ten window sizes, and the labels keep at least 4.5 : 1 on the light behind him.
- *Cost:* 467 KB of moving tiles on a computer, 261 KB on a phone, loaded after the page is ready, and not at all with reduced motion.
- *axe-core:* no violations at 390 and 1440px in both themes.
- *Not tested:* a real iPhone, Safari itself, a real screen reader. Lighthouse was not run again.
