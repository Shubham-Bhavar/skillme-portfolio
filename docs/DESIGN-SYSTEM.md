# Design system

How this portfolio looks, moves and behaves, and why. Every value below lives once, as a token in `:root` at the top of [`style.css`](../style.css). Components use the tokens, never raw values.

## Direction

**Everything comes from one desk.** The first screen is a 3D desk; what follows is what lies on it, in real materials: the laptop with my main project on its screen, the keys of the keyboard, notes on paper, an ID card, medals. Around these things the page is quiet: large light headlines in a serif, plenty of space, charcoal and one calm teal. Colour, depth and movement are saved for:

1. **The desk:** a 3D illustration of Shubham at work, cut out of its wall so it stands on the page colour, with 3D tiles in front that open the sections.
2. **The name,** which rises out of line masks once the page opens.
3. **The commit log:** a year of my real GitHub contributions as a heatmap.
4. **The laptop:** the first project runs on the screen of a rendered laptop; the others show real screenshots, or, for a project without a screen, its real output on a sheet.
5. **The keys:** my five core skills are glossy keys that go down under the pointer and lead to the work that shows them.
6. **The 3D objects:** one beside each heading and one on each award, in real materials: gold, silver, chrome, lacquer, wood, card and paper.

Everything else stays quiet: one teal accent, plain sentence-case labels, solid buttons. A card is drawn only around things (an award, a milestone, a form), never around a paragraph.

**Signature:** a small teal cube, one day of the contribution grid given depth. It marks what is real and current (my role, "Real data") and where you are: the current link in the navigation and the timeline milestones.

## The studio

| Piece | How it is built | Where |
| --- | --- | --- |
| **Scene** | two transparent WebP pictures, day and night (720, 1100 and 1888px wide), and a small depth map; `motion.js` draws them with WebGL so near things shift more than far ones | the hero only |
| **Tile** (`.tile`) | a rendered picture with a visible label, 70px in front of the scene (`translateZ`); a real link or button | Activity, Projects, Terminal, Skills, Role check |
| **Ring** (`.spot`) | a 12px teal ring on an object; its name appears on hover and focus | lamp, laptop, notebook, coffee |
| **Object** (`.object`) | a strip of 19 rendered angles, AVIF with a WebP fallback; `--f` picks one as the page scrolls and as the mouse moves over it | one per section, right of the heading (above it on phones), and one on every award |
| **Key** (`.core__key`) | a strip of 6 rendered positions, from up to pressed; a `steps(5)` transition runs through them | the five core skills |
| **Laptop** (`.laptop`) | one rendered picture behind the screenshot, which lies exactly on its screen; a soft reflection on the glass goes when you point at it | the first project |
| **Note** (`.principle`) | rendered paper with its own shadow, and a strip of tape; dark ink in both themes | About |
| **Small key** (`button.skill`) | CSS: a top, a front and a 4px side; pressed, it goes down 3px and stays down while its proof shows | every other skill |
| **Card** | see-through glass (`--glass`) with one hairline edge and one soft shadow (`--card-shadow`); swings up once, leans up to 3° to the pointer; never a second outline | awards, milestones, certificates, heatmap, repositories, the role check's result |
| **Button** | flat: a colour change on hover and `scale: .97` when pressed | buttons, filters, heatmap ranges, the theme toggle |

- **No box around the desk.** The picture has no background, so it takes the page colour in both themes. Its lower edge rests on the hairline of the results band.
- **One place for each object.** Same size, same side, same light (top left) in every section, so the page stays ordered.
- **How the objects are made.** Each one is described in code and path traced: the light is followed as it bounces, so metal mirrors the room, lacquer has a clear edge highlight, paper glows a little at its rim and every object throws a soft shadow. They stand on a polished surface: its faint reflection keeps them on the ground in the dark theme, where a shadow cannot be seen. Nineteen angles, 336px each. A turn always passes through the angles in between, so the reflections run over the surface and never jump.
- **One palette for everything rendered:** teal, navy, light wood, cream, graphite and lamp amber, taken from the desk.
- **Tiles and rings are placed in percent** of the picture (`--x`, `--y` in `index.html`), so they stay on their objects at every size.
- **Light has a source.** The lamp's ring darkens the desk with one brightness filter; the opening uses the same filter. In the sections, one soft light stands behind each 3D object (see Light and glass).
- **The terminal** opens over the laptop from its tile and closes with Escape or its button. Its screen is dark in both themes (`--screen #0B1016`, text `#AEB8C2` 9.5 : 1, muted `#7F8A96` 5.4 : 1, teal `#35C9AC` 9.2 : 1).
- **Real photo, 3D figure.** The illustration appears only at the desk. The photos in About and on the ID card are real.
- **Phones:** the scene is wider than the screen and moved left, so the person and the laptop fill it.

The layout and the motion were inspired by Sushmita Dasari's portfolio. Its code was only studied, not copied: everything here is written for this site, in its own colours and with its own content.

## Colour

**Dark Calm Teal** is the default theme: charcoal and one teal, calm rather than bright. The background is still and dark; teal is kept for what you can act on and a few small highlights. A **light theme** (Week 3) uses the same roles; its values follow the dark table.

| Role | Token | Value | Use |
| --- | --- | --- | --- |
| Page | `--bg` | `#080B10` | the main background |
| Band | `--bg-2` | `#0D121A` | the secondary background: the lower end of the gentle card gradient (card colour into band) |
| Surface | `--surface` | `#121923` | cards, panels, the heatmap |
| Raised | `--surface-2` | `#18212C` | hover surfaces, browser bars, number tiles |
| Text | `--text` | `#E8EDF2` | headings and body (16.7 : 1 on the page, 15.0 on a card, 13.8 on a hover surface) |
| Secondary | `--text-2` | `#9AA6B2` | lead text, descriptions (7.9 : 1, 7.1, 6.6) |
| Muted | `--muted` | `#858F9B` | small labels, dates, captions (6.0 : 1, 5.4, 5.0) |
| Accent | `--accent` | `#35C9AC` | buttons, links, active states, key figures (9.5 : 1 on the page, 7.8 on a hover surface) |
| Accent light | `--accent-hi` | `#5ED6BE` | hover of teal buttons, the busiest heatmap days |
| On accent | `--on-accent` | `#080B10` | text on teal (9.5 : 1; 11.1 on the hover teal) |
| Borders | `--line-2` | `#26343D` | card and control borders |
| Dividers | `--line` | `#26343D` at 60% | hairlines between things, a step quieter than borders |
| Warning | `--warn` | `#F08A7E` | only the "pay today" line of the forecast |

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
| Warning | `--warn` | `#B3372B` | the forecast only |

### How the themes are built

- **Light on `:root`, dark on `body.dark`.** Both blocks set the same tokens; `body.dark` overrides `:root`. `:root:has(> body.dark)` repeats the dark values on `<html>`, so the page edges, the scrollbars (`color-scheme`) and the overscroll area match the body.
- **Dark is the default:** the HTML ships with `<body class="dark">`. A script straight after `<body>` removes the class before the first paint when `localStorage` holds `"light"`, so a returning visitor never sees the wrong theme first. Without JavaScript the page is dark and the toggle is hidden.
- **Tints follow the theme.** Each colour that is used see-through has an `-rgb` triplet (`--accent-rgb`, `--text-rgb`, `--bg-rgb`, `--surface-rgb`), written as `rgb(var(--accent-rgb) / 0.24)`. Shadows use `--shadow-rgb` and a strength `--shadow-k` (1 in dark, 0.3 in light), so they stay soft on the light page. No colour is hard-coded outside the two token blocks, apart from the portrait's mint wash and a white sheen, which suit both themes.
- **The dark theme did not move:** after the colours became variables, full-page captures at 1440, 1024, 768 and 375 matched the page before Week 3 pixel for pixel; only the header changed, where the toggle now sits.

Rules:

- **Teal is used sparingly.** It marks the primary buttons, links, the current filter, the current section in the navigation and a few key figures. It never fills a large area, and it never glows.
- **The background is still.** No grids, no moving colour and no light that follows the mouse. The only light on the page is the desk's and one soft light per section.
- **Depth comes from surface steps and borders:** page, band, card, hover surface. No neon, no rainbow colours, no coloured shadows.
- **Text on teal is dark** (`--on-accent`), because white on teal fails contrast.
- **Contrast is measured, not assumed:** with the text hidden, the background under every text run was captured and compared with its colour, at 1440 and 375, in both themes. Every run meets AA: dark lowest 5.0 : 1 on desktop and 4.97 : 1 on a phone, light lowest 4.6 : 1 (the small teal timeline chips).

## Light and glass

- **Ambient light:** one still, soft light per section, behind the 3D object: teal in most, the lamp's warm amber in Projects and Activity (`--glow`, `--glow-a`: 13–15% in dark, less in light). It is one colour fading out, never two colours running into each other. About has none, because its ground is already lighter.
- **Glass has two layers.** Cards are see-through, so the light behind them shows; nothing moves behind a card, so they need no blur and cost nothing. Only the header and the bar of a case study, which text passes under, blur it (20px).
- **Without transparency:** with `prefers-reduced-transparency` both bars are solid. Print and Windows contrast themes have neither light nor glass.

## Type

Both families are served from `fonts/` (Latin subset, SIL Open Font License). The styles used on the first screen are preloaded.

- **Inria Serif** for everything people read. Headlines are light (300) with tight tracking, in one colour. Italic is kept for the surname in the hero.
- **IBM Plex Mono**, small, for controls, code and technology tags only. Labels are set in the serif, in sentence case, never in spaced capitals.
- **No full stops on headlines,** and no italics inside paragraphs: a stressed phrase there is brighter, not slanted. The teal italic surname in the hero is the one exception.
- **Four sizes, and nothing between them.** The size says how important a text is: one display line per section, titles for the things in it, text for what is read, small for controls. Only the hero name (up to 128px), the ID card and texts inside a picture have sizes of their own.

  | Token | Size | Use |
  | --- | --- | --- |
  | `--fs-small` | 14px | controls, technology tags, small labels |
  | `--fs-text` | 16px | everything that is read, project figures |
  | `--fs-title` | 22–28px | names of cards, skills and projects, key figures |
  | `--fs-display` | 40–72px | the one heading of a section, the name of a case study |

- **Weights:** 300 for large type, 400 for text, 500 for buttons, 700 for the small headings of a list.
- **Icons:** one line set, always in the colour of the text beside it.
- Numbers use `tabular-nums`, so they line up.

## Space and layout

- **Content width** 1200px. `--edge` keeps every section, the header and the footer on the same left and right lines.
- **8-point grid.** Margins, padding and gaps are multiples of 8px, with 4 and 12 as half steps inside controls. Exceptions: 1–3px corrections that line up small parts, the timeline (its marks stand on its line) and the ID card, which is a picture.
- **Sections** breathe with `--section-space`, fluid from 80px to 136px.
- **Order:** proof first. Projects, Skills, the role check, Achievements, Experience, Activity, repositories, About, Contact.
- **Corners by size:** buttons are pills; filters, fields and the heatmap range switch use 8–12px; pictures and small cards 16px (`--r-md`), large cards 24px (`--r-lg`).
- **Mobile first.** Breakpoints:

  | Width | Change |
  | --- | --- |
  | 40rem (640px) | the portrait and small grids go beside their text |
  | 48rem (768px) | projects, awards, repositories and the skills table in two columns, coding profiles in three, heatmap totals in four |
  | 64rem (1024px) | hero split (text and desk); the first project beside its text; role check, About, Experience and Contact in two columns; repositories in three |
  | 72rem (1152px) | the full navigation replaces the Menu button |

## Components

- **Header:** sticky; transparent over the hero, frosted once you scroll. A round theme toggle ends the row (a sun in dark, a moon in light; `aria-pressed` is true in Light mode). On phones and tablets it sits after the Menu button and stays above the open menu, whose circle still grows from the Menu button. At 72rem the header has room for the toggle but not for another link, so "My GitHub repos" has no navigation link of its own. It slides away while you scroll down and returns when you scroll up, or when it gets keyboard focus. Below 72rem the links sit behind a Menu button and open as a full-screen menu that grows from the button as a circle.
- **Hero:** one short line (role, and "Open to internships" with the signature cube), the name in two masked lines, a short intro, two buttons (they lean a few pixels towards the pointer) and three text links (GitHub, LinkedIn, LeetCode), beside the desk. Along its lower edge: four results, each a link to its proof.
- **Portrait:** in About, an arch (`border-radius` as half an ellipse) with a thin ring, the photo multiplied into a mint wash, and a slight 3D tilt that follows the pointer.
- **Terminal:** the output is a scrolling log that takes keyboard focus; below it, one input and four example commands. Typed text is only ever printed as text.
- **Role check:** samples and a text box on one side, the result on the other (stacked below 64rem). One square per skill sums it up: solid teal for shown in a project, paler for known, dashed for learning, outlined for not shown. It never turns that into a score.
- **Form fields:** a label above, a 1px edge (`--field-line`, `#7C8894` light and `#66727F` dark, at least 3.4 : 1), a 2px teal ring on focus, and the error under the field in `--warn`.
- **Section heads:** a large headline, one sentence where it helps, and the section's object. No numbers and no small label above. Projects and Contact are set one step larger; the role check and the repositories, which belong to the section before them, one step smaller.
- **Heatmap:** my public GitHub calendar as a snapshot (`data/contributions.json`, refreshed every day by `tools/sync-profile-data.mjs` in a GitHub Actions workflow), with a year, six months or 90 days, four totals and a readout. It is one keyboard stop; the arrow keys move between days.
- **Projects:** built from the `projects` array in `script.js`. With an odd number of cards the first one takes a whole row and stands on the laptop; the others are two in a row, pictures and texts on the same lines (`subgrid`). Under each picture: its caption and the buttons for the one before and after; the large card also has thumbnails with roving focus (only the chosen one is a Tab stop; arrows, Home and End move). The picture opens the case study, the small button on it a shared `<dialog>` at full size.
- **GitHub repos (Week 3):** a smaller section after Activity, loaded from the GitHub REST API. A language dropdown and a count line sit above a grid of cards (one column, two at 48rem, three at 64rem). Each card has the repository name, a three-line description, and a mono meta row: the teal signature square with the language, the star count and the last update. The whole card is the link, its focus ring is drawn around the card, and a small arrow moves on hover. My eight main repositories show first; "More repos" opens the rest (19 today), and the dropdown narrows them by language, with repositories without one under "Other". Loading shows "Loading..." beside a softly pulsing square (still with reduced motion). When GitHub does not answer, the last saved list stands under the message, with "Try again" and a link to GitHub.
- **Skills:** the five core skills as large keys: one row of five from 64rem, two columns with my main language first from 48rem, a list with the key on the left on phones. Below them eight groups in two columns. A skill on a small key shows its proof in the line under its group (hover, focus or a tap); a skill without a key has no project here. Every skill comes from my CV or a public repository.
- **Case study (portal):** one full-screen `<dialog>` for every project, always dark, in both themes. A bar with the place ("1 of 7"), Close and a progress line; then title, lead, large picture, and sections with the heading left and the content right (stacked on small screens). The steps of "How it fits together" sit on one line, with the signature cube on the step that matters most. The texts are in `case-studies.js`, the component in `portal.js`.
- **Award cards:** two faces in one grid cell, so the card is as tall as its longer side. Front: result and one line. Back: the facts and a link to the proof. A button on each side for the keyboard; the hidden side is `inert`.
- **Timeline and certificates:** experience and education on a line that draws itself, with the certificates in a sticky card beside it. A certificate with a public page gets a Verify link with its ID.
- **Skill badges:** in the HackerRank profile card, each badge is a small hexagon in its metal (gold `--gold`, silver `--silver`), the skill, its stars (one masked star repeated) and the level. The metal is the only colour.
- **The ID card:** a solid with two faces 8px apart on a rendered lanyard clip. The side in view lies exactly on the screen plane, so its text stays sharp. Front: institution, photo, programme, board, three results and a Code 128 barcode of my name (2px a line). Back: a QR code of this page and a return address. It swings in once, leans to the pointer and turns with its button; the hidden side is `inert`.
- **What I want to work on:** three rows, each a link to the project that proves it; the other interests are one quiet line.
- **Medals:** two rendered objects, silver and bronze, in the light of the section objects, only on real HackerRank results.
- **Contact:** a masked headline, the email as the primary button (it stays on one line, with smaller type on narrow phones), Copy email and Download CV, then my four profiles as a list: LinkedIn, GitHub, LeetCode and HackerRank. The form sits beside them from 64rem, below on smaller screens.
- **Project pictures (hover):** the edge of the picture turns teal and "Open case study" appears on it, with the button for full size in the corner. Pictures with controls do not tilt; the two sheets with real output lean up to 2° towards the pointer.
- **Small interactions:** text links draw an underline from the left on hover, arrows move a few pixels in their direction, and buttons and filters shrink slightly when pressed. The project, contact and hero buttons lean towards the pointer by at most 4px.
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
| **CSS** (`style.css`) | every animation: the opening, the terminal, line masks, rises, wipes, the forecast, hover, press and focus states |
| **`motion.js`** | when things start: the once-per-visit opening, reveals (an IntersectionObserver), the turning of the 3D objects, the header, pointer effects, skill notes, the copy button, and loading the heatmap when its section comes near |
| **`cinema.js`** | the large movements: the circle between sections, opening and closing a case study, the water and the portrait in About, turning the achievement cards |
| **`heatmap.js`** | drawing the heatmap; loaded only when its section is within 600px |

No animation library is used.

Rules:

- **The opening plays once per visit (about 2.5 s)** and is my signature, not a loading screen: the SB logo, traced from the original into four strokes, is written, extruded (20 stacked layers, 10 on phones) and set down on the laptop lid, where the same logo is engraved. The place is measured from the desk picture, so it fits every screen; if the lid is outside the screen, the logo fades where it stands. The `<head>` puts `intro`, `booting` and `lights-off` on `<html>` and loads `opening.js`, which sends `opening-plays` and `opening-ends`; if it has not started 1.6 s after the first frame, the desk appears without it. A key, a tap or scrolling ends it at once.
- **Nothing loops.** The terminal types once and then waits for a command; the balance forecast draws once, the first time it comes into view. The only repeating animation is the loading indicator of the repos list, while it loads.
- **One way to move between two states:** `morph()` in `cinema.js` (a View Transition). `portal-open` grows out of the card, `circle` opens from the click. Without the feature, or with reduced motion, the new state simply appears.
- **The hero zoom is CSS only** (`animation-timeline: scroll()`), from 64rem wide and 34rem high. It never changes how the page scrolls. Phones and tablets get a small push in.
- **The water moves only while the page scrolls** and comes to rest by itself.
- **Reduced motion:** with `prefers-reduced-motion: reduce` there is no opening, nothing is hidden for an entrance, the objects do not turn, nothing loops and the forecast is fully drawn. A key still shows whether it is pressed, without the movement.
- **Never stuck hidden:** waiting elements are hidden only when JavaScript runs (`js` on `<html>`) and motion is allowed. Content reached with Tab before it has been scrolled to appears at once.
- **Cheap properties:** animations move only `transform` and `opacity` (the terminal and the forecast also `clip-path`); none changes layout.
- **One pointer listener:** the cursor, magnetic buttons, picture, desk and portrait tilt all run from one delegated `pointermove` listener on the document, plus one animation-frame loop that stops when nothing is moving. Project cards re-rendered by the filters need no new listeners.

## Accessibility

- A skip link, visible focus rings, and meaningful `alt` text on every image.
- Links and buttons are at least 44px tall on phones. The rings on the desk are 28px, because the objects are close together; every place they open also has a full-size link.
- Text contrast meets WCAG AA (see the colour table).
- The menu works with touch, mouse and keyboard. Escape closes it and returns focus to the button.
- Filter results, the repository count, the loading and error messages, and the copied email are announced through live status lines.
- The theme toggle is a real button named "Light mode" with `aria-pressed`; it works with Enter and Space.
- The desk picture has a text alternative; the section objects, the keys and the laptop are decoration beside real text and links; the forecast has a text alternative. Tiles, rings and the terminal are real links, buttons and fields.
- Form errors, the form's result, the role check's result and the terminal's output are announced through live regions.
- In Windows contrast themes the rendered paper and the laptop's glass step back, and keys and notes get a plain border.

## Libraries

None. The page is HTML, CSS and plain JavaScript with no build step, so it runs on GitHub Pages as it is. The earlier GSAP and Three.js versions (with a 3D avatar) were removed in this redesign; they are in the Git history.
