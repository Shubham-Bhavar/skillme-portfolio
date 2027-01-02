# Design system

How this portfolio looks, moves and behaves, and why. Every value below lives once, as a token in `:root` at the top of [`style.css`](../style.css). Components use the tokens, never raw values.

## Direction

**Everything comes from one desk.** The first screen is a 3D desk; what follows is what lies on it, in real materials: the laptop with my main project on its screen, the keys of the keyboard, notes on paper, an ID card, medals. Around these things the page is quiet: large light headlines in a serif, plenty of space, charcoal and one calm teal. Colour, depth and movement are saved for:

1. **The desk:** a 3D illustration of Shubham at work, cut out of its wall so it stands on the page colour, with 3D tiles in front that open the sections.
2. **The name,** which rises out of line masks once the page opens.
3. **The commit log:** a year of my real GitHub contributions as a heatmap.
4. **The laptop:** the first project runs on the screen of a rendered laptop; the others show real screenshots, or, for a project without a screen, its real output on a sheet.
5. **The keys:** my five core skills are glossy keys that go down under the pointer and lead to the work that shows them.
6. **The walkthroughs:** one GiftGenius order and one of my solutions, a step at a time, with the code that does it.
7. **The 3D objects:** one beside each heading and one on each award, in real materials: gold, silver, chrome, lacquer, wood, card and paper.

Everything else stays quiet: one teal accent, plain sentence-case labels, solid buttons. A card is drawn only around things (an award, a milestone, a form), never around a paragraph.

**Signature:** a small teal cube, one day of the contribution grid given depth. It marks what is real and current (my role, "Real data") and where you are: the current link in the navigation and the timeline milestones.

## The studio

| Piece | How it is built | Where |
| --- | --- | --- |
| **Scene** | two transparent WebP pictures, day and night (720, 1100 and 1888px wide), and a small depth map; `desk.js` draws them with WebGL: he works, looks at the pointer, and near things shift more than far ones | the hero only |
| **Tile** (`.tile`) | a rendered picture with a visible label, 70px in front of the scene (`translateZ`); a real link or button | Activity, Projects, Terminal, Skills, Role check |
| **Ring** (`.spot`) | a 12px teal ring on an object; its name appears on hover and focus | lamp, laptop, notebook, coffee |
| **Object** (`.object`) | a strip of 19 rendered angles, AVIF with a WebP fallback; `--f` picks one as the page scrolls and as the mouse moves over it | one per section, right of the heading (above it on phones), and one on every award |
| **Key** (`.core__key`) | a strip of 6 rendered positions, from up to pressed; a `steps(5)` transition runs through them | the five core skills |
| **Laptop** (`.laptop`) | one rendered picture behind the screenshot, which lies exactly on its screen; a soft reflection on the glass goes when you point at it | the first project |
| **Note** (`.principle`) | rendered paper with its own shadow, and a strip of tape; dark ink in both themes | About |
| **Small key** (`button.skill`) | CSS: a top, a front and a 4px side; pressed, it goes down 3px and stays down while its proof shows | every other skill |
| **Card** | see-through glass (`--glass`) with one hairline edge and one soft shadow (`--card-shadow`); swings up once, leans up to 3° to the pointer; never a second outline | awards, milestones, certificates, heatmap, the walkthroughs, the role check's result |
| **Button** | flat: a colour change on hover and `scale: .97` when pressed | buttons, filters, heatmap ranges, the theme toggle |

- **No box around the desk.** The picture has no background, so it takes the page colour in both themes. Its lower edge rests on the hairline of the results band.
- **One place for each object.** Same size, same side, same light (top left) in every section, so the page stays ordered.
- **How the objects are made.** Each one is described in code and path traced: the light is followed as it bounces. Nineteen angles, 336px each; a turn always passes through the angles in between, so the reflections run over the surface and never jump.

### Seven rules for everything in 3D

| Rule | How it is done here | Where it runs |
| --- | --- | --- |
| **PBR materials** | real values for every surface: reflectance per metal, roughness, a clear coat with Fresnel on lacquer, grain on brushed metal, small differences in gloss as from use | in the render |
| **Soft shadows** | the lamps have a size, so a shadow is sharp where the object stands and soft further out | in the render |
| **HDRI lighting** | one room in high dynamic range, written in code: a warm window on the left (key), a cool strip on the right, a hard light behind, a small warm lamp, a teal screen, shelves. Every object reflects the same room | in the render |
| **Planar reflection** | the floor is polished: it mirrors the object, stronger at a flat angle, and fades out | in the render |
| **Volumetric fog** | one wide, soft beam from above left lights the clean air and the floor, and the object's own soft shadow is in it (`images/air/`, one still picture per object, 7 KB each); the desk lamp has a cone of its own | one background picture |
| **Particle system** | fine dust in that light (`air.js`): each speck has a place in space, is bright in the beam, dark in the shadow, hidden behind the object. Only a turning object or the pointer stirs it; then it settles and the drawing stops | canvas, about 35 specks |
| **Colour grading** | one grade for all: a film curve, a little contrast, cool shadows, warm lights, less saturation, so teal stays the brand's teal | in the render |

- **Why pictures and no 3D engine:** path tracing looks better than a live engine can on a phone, and the page loads no library. Only the dust is drawn live.
- **The light comes from one side** (top left) in the render, in the air and in the dust, or the scene falls apart.
- **The light melts into the page.** The rendered picture is only a mask: it says how much light falls where. Its colour (`--shine`) is one single tone taken from the page's own ground, and it fades to nothing before the picture ends. So there is no grain, no second hue and no edge, in either theme.
- **On cards there is no such light:** the card is its own surface.
- **One palette for everything rendered:** teal, navy, light wood, cream, graphite and lamp amber, taken from the desk.
- **Tiles and rings are placed in percent** of the picture (`--x`, `--y` in `index.html`), so they stay on their objects at every size.
- **The desk is lit like a studio portrait, with three lights.**
  - *Key:* a large, soft light from the front left. It models his face and jacket: lit on the left, falling off to the right.
  - *From behind:* a thin, cool line along his hair, ear, shoulder and chair, and a weaker one on the left, so he stands out from the wall. Both are in the two desk pictures (`images/studio/scene-*`).
  - *Wall:* a wide, soft light behind him (`.studio__scene::before`, `--wall`). It is the page colour lit up, so it has no edge and no texture, and it goes out with the lamp.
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

**Sea Glass.** Most light themes are white, or a grey so pale that it looks white. This one stands on a soft grey-green, the colour of glass worn by the sea: the brand's teal with almost all of its colour taken out. Because the page is not white, light has something to shine on: cards are lighter than the page, and the light around the 3D objects is really light. The teal is deeper so that it reads as text; buttons turn white-on-teal. Ratios are on the page, on the band and on a card.

| Role | Token | Value | Contrast |
| --- | --- | --- | --- |
| Page | `--bg` | `#CFE0D9` | |
| Band | `--bg-2` | `#C2D6CE` | |
| Surface | `--surface` | `#E9F3EE` | |
| Raised | `--surface-2` | `#DCEAE4` | |
| Text | `--text` | `#0B1A1C` | 13.0 : 1, 11.7, 15.7 |
| Secondary | `--text-2` | `#2C4244` | 7.8 : 1, 7.0, 9.4 |
| Muted | `--muted` | `#42585A` | 5.5 : 1, 5.0, 6.7 |
| Accent | `--accent` | `#06584B` | 6.1 : 1, 5.5, 7.4 |
| Accent deep | `--accent-hi` | `#044338` | hover of teal buttons, the busiest heatmap days (8.2 : 1) |
| On accent | `--on-accent` | `#FFFFFF` | white on teal 8.4 : 1 |
| Borders | `--line-2` | `#A8C0B7` | card and control borders |
| Dividers | `--line` | `#0B1A1C` at 14% | hairlines |
| Fields | `--field` | `#F4FAF7` | form fields, the lightest surface, edge `#5E7675` |
| Warning | `--warn` | `#98281D` | the forecast and field errors (5.8 : 1) |

### How the themes are built

- **Light on `:root`, dark on `body.dark`.** Both blocks set the same tokens; `body.dark` overrides `:root`. `:root:has(> body.dark)` repeats the dark values on `<html>`, so the page edges, the scrollbars (`color-scheme`) and the overscroll area match the body.
- **Dark is the default:** the HTML ships with `<body class="dark">`. A script straight after `<body>` removes the class before the first paint when `localStorage` holds `"light"`, so a returning visitor never sees the wrong theme first. Without JavaScript the page is dark and the toggle is hidden.
- **Tints follow the theme.** Each colour that is used see-through has an `-rgb` triplet (`--accent-rgb`, `--text-rgb`, `--bg-rgb`, `--surface-rgb`), written as `rgb(var(--accent-rgb) / 0.24)`. Shadows use `--shadow-rgb` and a strength `--shadow-k` (1 in dark, 0.34 in light), so they stay soft on the light page. No colour is hard-coded outside the two token blocks, apart from the portrait's mint wash and a white sheen, which suit both themes.
- **The dark theme did not move:** after the colours became variables, full-page captures at 1440, 1024, 768 and 375 matched the page before Week 3 pixel for pixel; only the header changed, where the toggle now sits.

Rules:

- **Teal is used sparingly.** It marks the primary buttons, links, the current filter, the current section in the navigation and a few key figures. It never fills a large area, and it never glows.
- **The background is still.** No grids, no moving colour and no light that follows the mouse. The only light on the page is the desk's and one soft light per section.
- **Depth comes from surface steps and borders:** page, band, card, hover surface. No neon, no rainbow colours, no coloured shadows.
- **Text on teal is dark** (`--on-accent`), because white on teal fails contrast.
- **Contrast is measured, not assumed:** with the text hidden, the background under every text run was captured and compared with its colour, at 1440 and 375, in both themes. Every run meets AA: dark lowest 5.0 : 1 on desktop and 4.97 : 1 on a phone, light lowest 4.6 : 1 (the small teal timeline chips).

## Light and glass

- **Ambient light:** one still, soft light per section, around the 3D object. It is one colour per theme, a pale teal in the dark and near-white on Sea Glass (`--glow`, `--shine`), fading out into the page; never two colours running into each other. In Projects it ends before the edge that slides over the desk. About has none, because its ground is already a step different.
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
- **Order:** proof first. Projects, one GiftGenius order, Skills, the role check, Achievements, Experience, Problem solving, Activity, repositories, About, Contact.
- **Corners by size:** buttons are pills; filters, fields and the heatmap range switch use 8–12px; pictures and small cards 16px (`--r-md`), large cards 24px (`--r-lg`).
- **Mobile first.** Breakpoints:

  | Width | Change |
  | --- | --- |
  | 40rem (640px) | the portrait and small grids go beside their text |
  | 48rem (768px) | projects, awards, repositories and the skills table in two columns, coding profiles in two, heatmap totals in four |
  | 64rem (1024px) | hero split (text and desk; from 48rem when the window is wider than it is tall); the first project beside its text; role check, About, Experience and Contact in two columns; repositories in three |
  | 72rem (1152px) | the full navigation replaces the Menu button |

## How much to show

- **Each fact stands in one place.** A number in the hero links to its proof; it is not told again in the next section.
- **One sentence per thing:** a card, a project or an entry says what it is. How it was built is in its case study.
- **Lists start short:** three projects, three matches in the role check, eight repositories, and the five skills I use most. One button shows the rest. Nothing is removed for people who search: all of it is on the page, in print and for screen readers once opened.
- **Low windows count too.** A laptop at 150% leaves about 570px: there the hero uses smaller steps, and its text never goes under the header or the results line.

## Components

- **Header:** sticky; transparent over the hero, frosted once you scroll. A round theme toggle ends the row (a sun in dark, a moon in light; `aria-pressed` is true in Light mode). On phones and tablets it sits after the Menu button and stays above the open menu, whose circle still grows from the Menu button. At 72rem the header has room for the toggle but not for another link, so "My GitHub repos" has no navigation link of its own. It slides away while you scroll down and returns when you scroll up, or when it gets keyboard focus. Below 72rem the links sit behind a Menu button and open as a full-screen menu that grows from the button as a circle.
- **Hero:** one short line ("Open to internships" with the signature cube, and the place), the name in two masked lines, what I am in three lines at title size (the job in full colour, the other two quieter), a short intro, two buttons (they lean a few pixels towards the pointer) and three text links (GitHub, LinkedIn, LeetCode), beside the desk. Along its lower edge: four results, each a link to its proof.
- **Portrait:** in About, an arch (`border-radius` as half an ellipse) with a thin ring, the photo multiplied into a mint wash, and a slight 3D tilt that follows the pointer.
- **Terminal:** the output is a scrolling log that takes keyboard focus; below it, one input and four example commands. Typed text is only ever printed as text.
- **Role check:** samples and a text box on one side, the result on the other (stacked below 64rem). One square per skill sums it up: solid teal for shown in a project, paler for known, dashed for learning, outlined for not shown. It never turns that into a score.
- **Form fields:** a label above, a 1px edge (`--field-line`, `#5E7675` light and `#66727F` dark, at least 3.5 : 1), a 2px teal ring on focus, and the error under the field in `--warn`.
- **Section heads:** a large headline, one sentence where it helps, and the section's object. No numbers and no small label above. A section that belongs to the one before it (one GiftGenius order, the role check, Activity, the repositories) starts a little closer to it. The two sections with a walkthrough have no object: the parcel and the number keys are theirs.
- **Heatmap:** my public GitHub calendar as a snapshot (`data/contributions.json`, refreshed every day by `tools/sync-profile-data.mjs` in a GitHub Actions workflow), with a year, six months or 90 days, four totals and a readout. It is one keyboard stop; the arrow keys move between days.
- **Projects:** built from the `projects` array in `script.js`. Three are shown first; "Show all 7 projects" adds the rest, and so does any link to one of them. A card says what the project is in one sentence, with its four main technologies; the case study has the rest. With an odd number of cards the first one takes a whole row and stands on the laptop; the others are two in a row, pictures and texts on the same lines (`subgrid`; the two sheets with real output have the 16:10 of a screenshot). Under each picture: its caption and the buttons for the one before and after; the large card also has thumbnails with roving focus (only the chosen one is a Tab stop; arrows, Home and End move). The picture opens the case study, the small button on it a shared `<dialog>` at full size.
- **GitHub repos (Week 3):** a smaller section after Activity, loaded from the GitHub REST API. A language dropdown and a count line sit above one board with thin lines between its cells (one column, two at 48rem, three at 64rem), so nine repositories do not become nine cards. Each cell has the repository name, one line of its description, and a mono meta row: the teal signature square with the language, the star count and the last update. The whole cell is the link, its focus ring is drawn inside the cell, and a small arrow moves on hover. My eight main repositories show first; "More repos" opens the rest (19 today), and the dropdown narrows them by language, with repositories without one under "Other". Loading shows "Loading..." beside a softly pulsing square (still with reduced motion). When GitHub does not answer, the last saved list stands under the message, with "Try again" and a link to GitHub.
- **Skills:** the five core skills as large keys: one row of five from 64rem, two columns with my main language first from 48rem, a list with the key on the left on phones. "All my skills" opens six groups (two columns, three from 72rem) with a short legend, because how far I know a skill is drawn, not claimed: a *raised key* was used and shows its proof in the line under its group (hover, focus or a tap); a *flat* one I know, without a project here; a *dashed* one I am learning now, in a row of its own. No percentages and no stars of my own. Every skill comes from my CV or a public repository.
- **Case study (portal):** one full-screen `<dialog>` for every project, always dark, in both themes. A bar with the place ("1 of 7"), Next (Enter), Close (Esc) and a progress line; a link or button reached with Tab keeps its own Enter, and on phones the link at the end of the page is enough; then title, lead, large picture, and sections with the heading left and the content right (stacked on small screens). The steps of "How it fits together" sit on one line, with the signature cube on the step that matters most. The texts are in `case-studies.js`, the component in `portal.js`.
- **Walkthroughs** (`.walk`, `walkthrough.js`): one board, Back, Next step and a counter; nothing plays by itself.
  - *One GiftGenius order:* five tabs on a line (arrows, Home and End move). The section's parcel travels to the chosen stop and turns three of its nineteen angles on the way. All five texts share one grid cell, so the board keeps its height.
  - *One solution:* the program really runs in the browser on the chosen row. Keys change places, a key in its own place turns teal, and the line of code at work is marked.
  - The code is quoted from the public repositories; "…" marks lines left out. Long lines wrap with their indentation, so nothing scrolls sideways.
  - Without JavaScript all five steps, and the result of the solution, are plain text. On paper the texts stay and the code goes.
- **Award cards:** from 64rem two wide and two narrow ones, mirrored, so the best result is the largest card. Two faces in one grid cell, so the card is as tall as its longer side. Front: result and one line. Back: the facts and a link to the proof. A button on each side for the keyboard; the hidden side is `inert`.
- **Timeline and certificates:** experience and education on a line that draws itself, with the certificates in a sticky card beside it. A certificate with a public page gets a Verify link with its ID.
- **Skill badges:** in the HackerRank profile card, each badge is a small hexagon in its metal (gold `--gold`, silver `--silver`), the skill, its stars (one masked star repeated) and the level. The metal is the only colour.
- **Notes:** my four principles on paper, one short sentence each, beside the ID card from 64rem and below it on smaller screens.
- **The ID card:** a solid with two faces 8px apart on a rendered lanyard clip. The side in view lies exactly on the screen plane, so its text stays sharp. Front: institution, photo, programme, board, three results and a Code 128 barcode of my name (2px a line). Back: a QR code of this page and a return address. It swings in once, leans to the pointer and turns with its button; the hidden side is `inert`.
- **Medals:** two rendered objects, silver and bronze, in the light of the section objects, only on real HackerRank results.
- **Contact:** a masked headline, the email as the primary button (it stays on one line, with smaller type on narrow phones), Copy email and Download CV, then my four profiles as a list: LinkedIn, GitHub, LeetCode and HackerRank. The form sits beside them from 64rem, below on smaller screens.
- **Project pictures (hover):** the edge of the picture turns teal and "Open case study" appears on it, with the button for full size in the corner. Pictures with controls do not tilt; the two sheets with real output lean up to 2° towards the pointer.
- **Small interactions:** text links draw an underline from the left on hover, arrows move a few pixels in their direction, and buttons and filters shrink slightly when pressed. The project, contact and hero buttons lean towards the pointer by at most 4px.
- **Cursor:** with a mouse or trackpad (and motion allowed), a small teal dot and a ring that trails it. The ring changes with what is under it:
  - a teal ring over links
  - a wide, soft disc over buttons
  - a large, soft teal ring over project pictures
  - a teal caret over text

  A click sends out one faint ripple. When a dialog is open (a case study, a picture at full size), the cursor moves into it, because a dialog lies above everything else on the page. None of the cursor takes pointer events, so clicks and text selection reach the page. Touch, keyboard and reduced-motion users keep the system cursor.

## Motion

One curve (`--ease`) and one owner for each movement:

| Who | What |
| --- | --- |
| **CSS** (`style.css`) | every animation: the opening, the terminal, line masks, rises, wipes, the forecast, hover, press and focus states |
| **`desk.js`** | the living desk: the person, the screen light, the steam, the cube, the moving tiles, and the depth of the picture |
| **`motion.js`** | when things start: the once-per-visit opening, reveals (an IntersectionObserver), the turning of the 3D objects, the header, pointer effects, skill notes, the copy button, and loading the heatmap when its section comes near |
| **`cinema.js`** | the large movements: the circle between sections, opening and closing a case study, the water and the portrait in About, turning the achievement cards |
| **`heatmap.js`** | drawing the heatmap; loaded only when its section is within 600px |

No animation library is used.

Rules:

- **The opening plays once per visit (about 2.5 s)** and is my signature, not a loading screen: the SB logo, traced from the original into four strokes, is written, extruded (20 stacked layers, 10 on phones) and set down on the laptop lid, where the same logo is engraved. The place is measured from the desk picture, so it fits every screen; if the lid is outside the screen, the logo fades where it stands. The `<head>` puts `intro`, `booting` and `lights-off` on `<html>` and loads `opening.js`, which sends `opening-plays` and `opening-ends`; if it has not started 1.6 s after the first frame, the desk appears without it. A key, a tap or scrolling ends it at once.
- **The desk is alive, and every effect has a cause.** He types; the code runs; the screen lights him and the SB on the lid; one cube (one contribution) flies into a tile; that tile turns and its parts move; he looks at it. One tile at a time, never all five, and nothing floats about without a reason. The coffee steams because it is hot.
- **His code is on the wall.** It stands behind him, in the accent colour, with quoted text in the text colour. Each program is a short line of Java about one tile, and its answer is true: numbers are read from the page. Code in `--fs-small` (`--fs-text` from 72rem), the answer in the italic of the name. On phones, upright or on their side, there is no room for a line of code, so he types the answer. What he writes never touches a tile, its name or him; while the terminal is open, the wall and the tile names wait behind it. On phones and upright tablets the tile names grow with the visitor's text size only as far as they have room.
- **His moment.** After "Hello!" and after every other program he stops for 3.6 seconds: chin up, a slow turn to the visitor, a light in the accent colour behind him (`.aura`) that fades into the wall, and a rim of it on one side of his hair and shoulders. The tile labels turn to the text colour meanwhile, so they stay readable on the light.
- **The body has weight.** He leans in to type and back when the code runs, his eyes follow the line he types, every key goes through his shoulder and head, and with "Hello!" he looks up and nods once. His face stays as it is in the picture. Lean, shoulders and nod are springs, so they swing a little and settle. He turns about his hips: the head goes furthest, the hands stay on the keys.
- **Uneven on purpose.** No two breaths, pauses or rounds are equally long, and the eyes go before the head. The lamp switches it off; it also stops out of sight and behind a case study, and on a phone after three rounds, until the next touch.
- **Moving tiles are rendered, not faked:** 24 pictures per tile from the same 3D models and light as the still ones (`images/studio/move-*.webp`; 467 KB in all, 261 KB for phones, loaded after the page is ready).
- **Nothing else loops, and the walkthroughs wait.** They move only when a step is chosen. The terminal types once and then waits for a command; the balance forecast draws once, the first time it comes into view. The only repeating animation is the loading indicator of the repos list, while it loads.
- **One way to move between two states:** `morph()` in `cinema.js` (a View Transition). `portal-open` grows out of the card, `circle` opens from the click. Without the feature, or with reduced motion, the new state simply appears.
- **The hero zoom is CSS only** (`animation-timeline: scroll()`), in every window that is wider than it is tall, from 48rem wide and 26rem high. It never changes how the page scrolls. Phones and upright tablets get a hand-over instead: at the end of the hero the camera moves closer, and the desk stays behind while Projects slides over it. Browsers without scroll timelines simply scroll.
- **The water moves only while the page scrolls** and comes to rest by itself.
- **Reduced motion:** with `prefers-reduced-motion: reduce` there is no opening, nothing is hidden for an entrance, the objects do not turn, the desk is a plain picture, nothing loops and the forecast is fully drawn. A key still shows whether it is pressed, without the movement.
- **Never stuck hidden:** waiting elements are hidden only when JavaScript runs (`js` on `<html>`) and motion is allowed. Content reached with Tab before it has been scrolled to appears at once.
- **Cheap properties:** animations move only `transform` and `opacity` (the terminal and the forecast also `clip-path`); none changes layout.
- **One pointer listener:** the cursor, magnetic buttons, picture and portrait tilt all run from one delegated `pointermove` listener on the document, plus one animation-frame loop that stops when nothing is moving. The desk has its own pair, on the hero only. Project cards re-rendered by the filters need no new listeners.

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
