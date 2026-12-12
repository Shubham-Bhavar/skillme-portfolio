# Design system

How this portfolio looks, moves and behaves, and why. Every value below lives once, as a token in `:root` at the top of [`style.css`](../style.css). Components use the tokens, never raw values.

## Direction

**An isometric developer studio.** The whole page is one room seen from one fixed angle and lit from the top left: an editorial page set in a serif, with large light headlines, small mono details and plenty of space, in charcoal and one calm teal. Colour, depth and movement are saved for a few moments:

1. **The desk:** an isometric workstation built from CSS 3D boxes in the hero, with real code on its monitor, a commit grid on its laptop and a terminal that types real commands once.
2. **The name,** which rises out of line masks once the page opens.
3. **The commit log:** a year of my real GitHub contributions as a heatmap.
4. **The project rows:** a real screenshot in a browser frame, or a small animated drawing of what the project does.

Everything else stays quiet: one teal accent, sentence-case mono labels, solid buttons and hairlines.

**Signature:** a small teal cube, one day of the contribution grid given depth. It marks what is real and current (my role, "Real data") and where you are: every section number, the current link in the navigation and the timeline milestones.

## The studio

Two kinds of depth, and one rule between them: **text never sits on a tilted plane.**

| Piece | How it is built | Where |
| --- | --- | --- |
| **Box** (`.iso`) | a top face and two side faces (`::before`, `::after`) placed with `rotateX(-90deg)` / `rotateY(-90deg)`, lifted by `--z` and `--h`, on a stage turned `rotateX(58deg) rotateZ(-45deg)` | the hero desk only: floor, four legs, desk top, monitor foot and neck, laptop |
| **Panel** | a vertical plane on a box (`rotateX(-84deg)` for the monitor, `-76deg` for the laptop lid) | the monitor and the laptop screen |
| **Card** | flat: one 1px hairline border (`--line-2`) and one soft shadow (`--card-shadow`); never a second outline or a drawn front edge | numbers, principle notes, the ID card, core keys, heatmap, repository cards, skill panels, awards, milestones, certificates, contact links |
| **Button** | flat: the base button styles, a colour change on hover and `scale: .97` when pressed | buttons, project links, filters, heatmap ranges, the theme toggle, skills |

- **Faces** come from four tokens per theme: `--face-top`, `--face-left` (towards the light), `--face-front` (away from it) and `--face-edge`, used by the desk only. The cubes use `--accent`, `--accent-side` and `--accent-edge`.

  | Token | Dark | Light |
  | --- | --- | --- |
  | `--face-top` | `#18212C` | `#FFFFFF` |
  | `--face-left` | `#121923` | `#E3E9EE` |
  | `--face-front` | `#0D121A` | `#D2DBE2` |
  | `--face-edge` | `#26343D` | `#C3CED6` |
  | `--accent-side` | `#29A890` | `#075C4E` |
  | `--accent-edge` | `#1E8A76` | `#054A3F` |

- **Screens are dark in both themes** (`--screen #0B1016`, text `#AEB8C2` 9.5 : 1, muted `#7F8A96` 5.4 : 1, teal `#35C9AC` 9.2 : 1).
- **A room, not a floating desk.** The stage also carries a floor, a rug and two walls standing on its far edges (`rotateX(-90deg)` and `rotateY(-90deg)`; the right wall's face is turned a quarter so what hangs on it stands upright). Room tokens: `--wall-a/b`, `--floor`, `--rug`, `--frame`, `--sky-*`, `--book-*`, `--leaf`, `--pot`, `--tape`, in both themes.
- **A real desk, not a diagram.** A walnut top on steel legs, a monitor showing this site's code in an editor, a keyboard and mouse set down a little crooked, the laptop with the commit grid, two books, a mug, a notebook with a teal pen, a sticky note and the laptop cable running off the edge. Materials have their own tokens (`--wood-*`, `--plastic-*`, `--steel`, `--paper`, `--mug`) in both themes.
- **Light has a source.** The lamp at the back left throws a warm pool on the desk (`--lamp-pool`); the monitor spills a faint cool light in front of it. Nothing glows.
- **Round things are drawn, then stood up.** The lamp and the mug are small SVG drawings turned to face the viewer (`.studio__stand` undoes the stage's turn); boxes stay CSS 3D.
- **One window:** the terminal sits in front of the desk, the only text in the scene meant to be read. There are no floating cards.
- **The portrait** hangs in About: the same arch, with one thin ring.
- **Phones:** the same desk, a little smaller, with the terminal below it. Project pictures rest on one soft shadow.

The layout and the motion were inspired by Sushmita Dasari's portfolio. Its code was only studied, not copied: everything here is written for this site, in its own colours and with its own content.

## Colour

**Dark Calm Teal** is the default theme: charcoal and one teal, calm rather than bright. The background is still and dark; teal is kept for what you can act on and a few small highlights. A **light theme** (Week 3) uses the same roles; its values follow the dark table.

| Role | Token | Value | Use |
| --- | --- | --- | --- |
| Page | `--bg` | `#080B10` | the main background |
| Band | `--bg-2` | `#0D121A` | the secondary background: the lower end of the gentle card gradient (card colour into band) |
| Surface | `--surface` | `#121923` | cards, panels, the heatmap |
| Raised | `--surface-2` | `#18212C` | hover surfaces, browser bars, chat bubbles in drawings |
| Text | `--text` | `#E8EDF2` | headings and body (16.7 : 1 on the page, 15.0 on a card, 13.8 on a hover surface) |
| Secondary | `--text-2` | `#9AA6B2` | lead text, descriptions (7.9 : 1, 7.1, 6.6) |
| Muted | `--muted` | `#858F9B` | small labels, dates, captions (6.0 : 1, 5.4, 5.0) |
| Accent | `--accent` | `#35C9AC` | buttons, links, active states, key figures (9.5 : 1 on the page, 7.8 on a hover surface) |
| Accent light | `--accent-hi` | `#5ED6BE` | hover of teal buttons, the busiest heatmap days |
| On accent | `--on-accent` | `#080B10` | text on teal (9.5 : 1; 11.1 on the hover teal) |
| Borders | `--line-2` | `#26343D` | card and control borders |
| Dividers | `--line` | `#26343D` at 60% | hairlines between things, a step quieter than borders |
| Warning | `--warn` | `#F08A7E` | only inside the project drawings (a low trust score, a safety floor) |

The muted tier is not part of the approved eight colours: it is the dimmer grey the page already used for small meta text, tuned to the new ramp so it still meets AA on every background.

### Light theme

The same roles on an off-white page. The teal is deeper so that it reads as text on light surfaces; buttons turn white-on-teal. Ratios are on the page, on the band and on a hover surface.

| Role | Token | Value | Contrast |
| --- | --- | --- | --- |
| Page | `--bg` | `#F6F8FA` | |
| Band | `--bg-2` | `#EEF2F5` | |
| Surface | `--surface` | `#FFFFFF` | |
| Raised | `--surface-2` | `#EDF2F5` | |
| Text | `--text` | `#0E141B` | 17.4 : 1, 16.4, 16.4 |
| Secondary | `--text-2` | `#44505C` | 7.7 : 1, 7.3, 7.3 |
| Muted | `--muted` | `#56626E` | 5.9 : 1, 5.5, 5.5 |
| Accent | `--accent` | `#0A7563` | 5.3 : 1, 5.0, 5.0 |
| Accent deep | `--accent-hi` | `#075C4E` | hover of teal buttons, the busiest heatmap days (7.4 : 1) |
| On accent | `--on-accent` | `#FFFFFF` | white on teal 5.6 : 1, on the hover teal 7.9 |
| Borders | `--line-2` | `#C9D3DA` | card and control borders |
| Dividers | `--line` | `#0E141B` at 10% | hairlines |
| Warning | `--warn` | `#B3372B` | project drawings only |

### How the themes are built

- **Light on `:root`, dark on `body.dark`.** Both blocks set the same tokens; `body.dark` overrides `:root`. `:root:has(> body.dark)` repeats the dark values on `<html>`, so the page edges, the scrollbars (`color-scheme`) and the overscroll area match the body.
- **Dark is the default:** the HTML ships with `<body class="dark">`. A script straight after `<body>` removes the class before the first paint when `localStorage` holds `"light"`, so a returning visitor never sees the wrong theme first. Without JavaScript the page is dark and the toggle is hidden.
- **Tints follow the theme.** Each colour that is used see-through has an `-rgb` triplet (`--accent-rgb`, `--text-rgb`, `--bg-rgb`, `--bg-2-rgb`, `--surface-rgb`), written as `rgb(var(--accent-rgb) / 0.24)`. Shadows use `--shadow-rgb` and a strength `--shadow-k` (1 in dark, 0.3 in light), so they stay soft on the light page. No colour is hard-coded outside the two token blocks, apart from the portrait's mint wash and a white sheen, which suit both themes.
- **The dark theme did not move:** after the colours became variables, full-page captures at 1440, 1024, 768 and 375 matched the page before Week 3 pixel for pixel; only the header changed, where the toggle now sits.

Rules:

- **Teal is used sparingly.** It marks the primary buttons, links, the current filter, the current section in the navigation and a few key figures. It never fills a large area, and it never glows.
- **The background is still.** No grids, no coloured washes behind sections and no light that follows the mouse. The only coloured light on the page is inside the desk scene.
- **Depth comes from surface steps and borders:** page, band, card, hover surface. No neon, no rainbow colours, no coloured shadows.
- **Text on teal is dark** (`--on-accent`), because white on teal fails contrast.
- **Contrast is measured, not assumed:** with the text hidden, the background under every text run was captured and compared with its colour, at 1440 and 375, in both themes. Every run meets AA: dark lowest 5.0 : 1 on desktop and 4.97 : 1 on a phone, light lowest 4.6 : 1 (the small teal timeline chips). The award text keeps a soft halo in the card's colour, so the outlined numeral never touches the letters.

## Type

Both families are served from `fonts/` (Latin subset, SIL Open Font License). The styles used on the first screen are preloaded.

- **Inria Serif** for everything people read. Headlines are light (300) with tight tracking, in one colour. Italic is kept for the surname in the hero.
- **IBM Plex Mono**, small, for anything machine-like: section numbers, labels, technology tags, counts and captions. Labels are in sentence case with slight tracking (0.02em), never in spaced capitals.
- **No full stops on headlines,** and no italics inside paragraphs: a stressed phrase there is brighter, not slanted. The teal italic surname in the hero is the one exception.
- Sizes are fluid with `clamp()`, from the 11px mono labels to the hero name (up to 128px).
- Numbers use `tabular-nums`, so count-ups never change width.

## Space and layout

- **Content width** 1200px. `--edge` keeps every section, the header and the footer on the same left and right lines.
- **Sections** breathe with `--section-space`, fluid from 80px to 160px.
- **Corners by size:** buttons are pills; filters, skill chips and the heatmap range switch use 8–12px; technology tags and timeline chips 6px; cards 14–20px (`--r-md`, `--r-lg`).
- **Mobile first.** Breakpoints:

  | Width | Change |
  | --- | --- |
  | 40rem (640px) | skill panels go to two columns |
  | 48rem (768px) | numbers in three columns, award and contact cards in rows, heatmap totals in four |
  | 64rem (1024px) | hero split (text and portrait), project rows side by side, alternating; About and Experience in two columns |
  | 72rem (1152px) | the full navigation replaces the Menu button |

## Components

- **Header:** sticky; transparent over the hero, frosted once you scroll. A round theme toggle ends the row (a sun in dark, a moon in light; `aria-pressed` is true in Light mode). On phones and tablets it sits after the Menu button and stays above the open menu, whose circle still grows from the Menu button. At 72rem the header has room for the toggle but not for another link, so "My GitHub repos" has no navigation link of its own. It slides away while you scroll down and returns when you scroll up, or when it gets keyboard focus. Below 72rem the links sit behind a Menu button and open as a full-screen menu that grows from the button as a circle.
- **Hero:** a quiet mono role line with the signature cube, the name in two masked lines, a short intro, two buttons (they lean a few pixels towards the pointer) and four text links (GitHub, LinkedIn, LeetCode, Contact), beside the studio desk. The numbers row follows directly under the hero.
- **Portrait:** in About, an arch (`border-radius` as half an ellipse) with a thin ring, the photo multiplied into a mint wash, a slight 3D tilt that follows the pointer, and a "Fig. 01" caption.
- **Numbers:** six figures that count up once, each on a hairline.
- **Section heads:** a mono number and name, then a large headline.
- **Heatmap:** my public GitHub calendar as a snapshot (`data/contributions.json`, refreshed every day by `tools/sync-profile-data.mjs` in a GitHub Actions workflow), with a year, six months or 90 days, four totals and a readout. It is one keyboard stop; the arrow keys move between days.
- **Project rows:** built from the `projects` array in `script.js`. A visual on one side (a screenshot in a browser frame, or a CSS drawing), the story on the other: number and kind, title, description, up to three figures, technologies and links. Projects with screenshots have a viewer: the stage (16:10, the picture contained), a caption read aloud on change, and a thumbnail row with roving focus (only the chosen thumbnail is a Tab stop; arrows, Home and End move). The stage opens a shared `<dialog>` at full size; the viewer does not tilt, because it has controls in it.
- **GitHub repos (Week 3):** a section after Projects, sharing its number (03, "Live from GitHub"), loaded from the GitHub REST API. A language dropdown and a count line sit above a grid of cards (one column, two at 48rem, three at 64rem). Each card has the repository name, a three-line description, and a mono meta row: the teal signature square with the language, the star count and the last update. The whole card is the link, its focus ring is drawn around the card, and a small arrow moves on hover. Every public repository shows at once (19 today); the dropdown narrows them by language, and repositories with no language are grouped under "Other". Loading shows "Loading..." beside a softly pulsing square (still with reduced motion); errors and the empty state use the dashed box of the projects' empty state, with "Try again" and a link to GitHub.
- **Skill panels:** eight equal panels (one column, two at 40rem, four at 72rem): languages, backend, frontend, databases, testing and quality, DevOps and hosting, AI and workflow, fundamentals. Every skill comes from my CV or a public repository (pom.xml, Dockerfile, JUnit tests, GitHub Actions workflows, the Vercel and Railway deployments). A skill that a project proves is a button; hovering, focusing or tapping it shows where I used it. Other skills are dashed and quiet. One mono line under the panels names what I am learning now.
- **Award cards:** a large outlined numeral behind each result.
- **Timeline and certificates:** experience and education on a line that draws itself, with the certificates in a sticky card beside it. A certificate with a public page gets a Verify link with its ID.
- **Skill badges:** in the HackerRank profile card, each badge is a small hexagon in its metal (gold `--gold`, silver `--silver`), the skill, its stars (one masked star repeated) and the level. The metal is the only colour.
- **The ID card:** a college ID on a lanyard: a header band in the accent with the institution, the photo with labelled programme and board, the three results, and a barcode with a machine-readable line made only from real facts.
- **Contact:** a masked headline at most 5.5rem, the email as the primary button (it stays on one line, with smaller type on narrow phones), Copy email and Download CV, then four profile cards: LinkedIn, GitHub, LeetCode and HackerRank (one column, two at 40rem, four at 64rem).
- **Project pictures (hover):** a 1px teal hairline appears around the picture, which lifts on a soft neutral shadow that leans away from the pointer, and its screenshot zooms to 104%. With a mouse and motion allowed, it also tilts up to 2° towards the pointer and settles back slowly when the pointer leaves. Only the picture tilts; the text beside it stays flat and readable.
- **Small interactions:** text links draw an underline from the left on hover, technology tags get a teal edge, and buttons and filters shrink slightly when pressed. Project buttons, the contact buttons and the hero buttons lean towards the pointer by at most 4px.
- **Cursor:** with a mouse or trackpad (and motion allowed), a small teal dot and a ring that trails it. The ring changes with what is under it:
  - a teal ring over links
  - a wide, soft disc over buttons
  - a large, soft teal ring over project pictures
  - a teal caret over text

  A click sends out one faint ripple. None of the cursor takes pointer events, so clicks and text selection reach the page. Touch, keyboard and reduced-motion users keep the system cursor.

## Motion

One curve (`--ease`) and one owner for each movement:

| Who | What |
| --- | --- |
| **CSS** (`style.css`) | every animation: the studio entrance, the terminal, line masks, rises, wipes, the drawings, hover, press and focus states |
| **`motion.js`** | when things start: the once-per-visit opening, reveals (an IntersectionObserver; project rows that arrive together are staggered), count-ups, the header, pointer effects, skill notes, the copy button, and loading the heatmap when its section comes near |
| **`heatmap.js`** | drawing the heatmap; loaded only when its section is within 600px |

No animation library is used.

Rules:

- **The boot screen plays first, once per visit (1.6 s),** set up in the `<head>`: `intro` and `booting` go on `<html>`, every animation in the page waits (`animation-play-state: paused`) until `booting` comes off, and motion.js starts the studio timer when the boot screen ends. It closes like a monitor switching off (`clip-path` to a teal line). Any key or tap ends it; reduced motion and later pages skip it.
- **The studio entrance plays once per visit,** and never hides the text: the floor appears, the legs rise, the desk settles, the monitor stands up and the laptop opens, then the lamp, the mug and the terminal arrive (about 2.6 s). Skip intro, Escape, scrolling or Tab end it at once, by taking the `intro` class off `<html>`, which leaves every part in its final place. The flag is kept in `sessionStorage` and set in the `<head>` before the first paint.
- **Nothing loops.** The terminal types once and its cursor blinks eight times; each project drawing plays once, the first time it comes into view (it waits, paused, until then: `.is-offscreen`), and stops on a final frame that still means something (the low trust score, the balance line, a practice grid). The only repeating animation is the loading indicator of the repos list, while it loads.
- **Reduced motion:** with `prefers-reduced-motion: reduce` there is no opening, nothing is hidden for an entrance, numbers do not count, nothing loops and the drawings show their final frame.
- **Never stuck hidden:** waiting elements are hidden only when JavaScript runs (`js` on `<html>`) and motion is allowed. Content reached with Tab before it has been scrolled to appears at once.
- **Cheap properties:** animations move only `transform` and `opacity` (the terminal and the code drawing also `clip-path`); none changes layout.
- **One pointer listener:** the cursor, magnetic buttons, picture, desk and portrait tilt all run from one delegated `pointermove` listener on the document, plus one animation-frame loop that stops when nothing is moving. Project cards re-rendered by the filters need no new listeners.

## Accessibility

- A skip link, visible focus rings, and meaningful `alt` text on every image.
- Every link and button is at least 44px tall on phones.
- Text contrast meets WCAG AA (see the colour table).
- The menu works with touch, mouse and keyboard. Escape closes it and returns focus to the button.
- Filter results, the repository count, the loading and error messages, and the copied email are announced through live status lines.
- The theme toggle is a real button named "Light mode" with `aria-pressed`; it works with Enter and Space.
- The studio and the drawings are `aria-hidden`; everything they show is also in the text of the page. Skip intro is a real button, outside the hidden studio.

## Libraries

None. The page is HTML, CSS and plain JavaScript with no build step, so it runs on GitHub Pages as it is. The earlier GSAP and Three.js versions (with a 3D avatar) were removed in this redesign; they are in the Git history.
