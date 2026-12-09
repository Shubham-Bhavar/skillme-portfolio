# Design system

How this portfolio looks, moves and behaves, and why. Every value below lives once, as a token in `:root` at the top of [`style.css`](../style.css). Components use the tokens, never raw values.

## Direction

An editorial dark page set in a serif. Large light headlines, small mono details, hairlines and plenty of space, in charcoal and one calm teal. Colour and movement are saved for a few moments:

1. **The portrait in an arch:** my photo in an arched frame, multiplied into a soft mint wash, inside three orbits that carry the stack I work in (Java, Spring, SQL, AI), with dots travelling round them. Two glass badges with my best hackathon results float beside it.
2. **The name,** which rises out of line masks once the page opens.
3. **The commit log:** a year of my real GitHub contributions as a heatmap.
4. **The project rows:** a real screenshot in a browser frame, or a small animated drawing of what the project does.

Everything else stays quiet: one teal accent, sentence-case mono labels, solid buttons and hairlines.

**Signature:** a small teal square, the size of one day in the contribution grid, marks what is real and current. It sits before my role in the hero and before "Real data" on the heatmap, and nowhere else.

The layout and the motion were inspired by Sushmita Dasari's portfolio. Its code was only studied, not copied: everything here is written for this site, in its own colours and with its own content.

## Colour

**Dark Calm Teal:** charcoal and one teal, calm rather than bright. The background is still and dark; teal is kept for what you can act on and a few small highlights.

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

Rules:

- **Teal is used sparingly.** It marks the primary buttons, links, the current filter, the current section in the navigation, the italic phrase in each headline and a few key figures. It never fills a large area, and it never glows.
- **The background is still.** No coloured gradients behind sections and no light that follows the mouse. The hero keeps its faint grid and one soft teal light behind the portrait (6% opacity). Skill panels and award cards brighten slightly where the pointer is, inside the card only.
- **Depth comes from surface steps and borders:** page, band, card, hover surface. No neon, no rainbow colours, no coloured shadows.
- **Text on teal is dark** (`--on-accent`), because white on teal fails contrast.
- **Contrast is measured, not assumed:** with the text hidden, the background under every text run was captured and compared with its colour, at 1440 and 375. Every run meets AA (lowest 5.0 : 1 on desktop, 4.97 : 1 on a phone). The award text keeps a soft halo in the card's colour, so the outlined numeral never touches the letters.

## Type

Both families are served from `fonts/` (Latin subset, SIL Open Font License). The styles used on the first screen are preloaded.

- **Inria Serif** for everything people read. Headlines are light (300) with tight tracking; one word in each is italic and teal.
- **IBM Plex Mono**, small, for anything machine-like: section numbers, labels, technology tags, counts, captions and the ticker. Labels are in sentence case with slight tracking (0.02em), never in spaced capitals.
- **No full stops on headlines,** and no italics inside paragraphs: a stressed phrase there is brighter, not slanted. The italic teal phrase belongs to headlines only.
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

- **Header:** sticky; transparent over the hero, frosted once you scroll. It slides away while you scroll down and returns when you scroll up, or when it gets keyboard focus. Below 72rem the links sit behind a Menu button and open as a full-screen menu that grows from the button as a circle.
- **Hero:** a quiet mono role line with the signature square, a mono eyebrow, the name in two masked lines, a short intro, two buttons (they lean a few pixels towards the pointer) and three text links. A ticker of my results runs along the bottom.
- **Portrait:** an arch (`border-radius` as half an ellipse) with a thin ring, the photo multiplied into a mint wash, a sheen and a slight 3D tilt that follow the pointer, a "Fig. 01" caption, two corner marks and two floating badges. The labels sit still on three rings while a dashed ring and two dots travel round; only transforms move, so this runs on the compositor.
- **Numbers:** six figures that count up once, each on a hairline.
- **Section heads:** a mono number and name, then a large headline.
- **Heatmap:** my public GitHub calendar as a snapshot (`data/contributions.json`, refreshed every day by `tools/sync-profile-data.mjs` in a GitHub Actions workflow), with a year, six months or 90 days, four totals and a readout. It is one keyboard stop; the arrow keys move between days.
- **Project rows:** built from the `projects` array in `script.js`. A visual on one side (a screenshot in a browser frame, or a CSS drawing), the story on the other: number and kind, title, description, up to three figures, technologies, links and a folded screenshot gallery.
- **Skill panels:** a skill that a project on this page proves is a button; hovering, focusing or tapping it shows where I used it. Other skills are dashed and quiet.
- **Award cards:** a large outlined numeral behind each result.
- **Timeline and certificates:** experience and education on a line that draws itself, with the certificates in a sticky card beside it.
- **Contact:** a three-line masked headline, the email as the primary button, a copy button, and three cards.
- **Project pictures (hover):** a 1px teal hairline appears around the picture, which lifts on a soft neutral shadow that leans away from the pointer, and its screenshot zooms to 104%. With a mouse and motion allowed, it also tilts up to 2° towards the pointer and settles back slowly when the pointer leaves. Only the picture tilts; the text beside it stays flat and readable.
- **Small interactions:** text links draw an underline from the left on hover, technology tags get a teal edge, and buttons and filters shrink slightly when pressed. Project buttons, the contact buttons and the hero buttons lean towards the pointer by at most 4px.
- **Cursor:** with a mouse or trackpad (and motion allowed), a small teal dot and a ring that trails it like the orbits. The ring changes with what is under it:
  - a teal ring over links
  - a wide, soft disc over buttons
  - a large, soft teal ring over project pictures
  - a teal caret over text

  A click sends out one faint ripple. None of the cursor takes pointer events, so clicks and text selection reach the page. Touch, keyboard and reduced-motion users keep the system cursor.

## Motion

One curve (`--ease`) and one owner for each movement:

| Who | What |
| --- | --- |
| **CSS** (`style.css`) | every animation: the opening sequence, line masks, rises, wipes, orbits, ticker, badges, the drawings, hover and focus states |
| **`motion.js`** | when things start: the once-per-visit opening, reveals (an IntersectionObserver; project rows that arrive together are staggered), count-ups, the header, pointer effects, skill notes, the copy button, and loading the heatmap when its section comes near |
| **`heatmap.js`** | drawing the heatmap; loaded only when its section is within 600px |

No animation library is used.

Rules:

- **The opening plays once per visit.** The SB monogram draws itself, then lifts away (1.7 s). The flag is kept in `sessionStorage`, and it is set in the `<head>` before the first paint, so a reload in the same visit never flashes it.
- **Loops rest off screen.** The orbits, badges, ticker and project drawings pause while they are not visible (`.is-offscreen`).
- **Reduced motion:** with `prefers-reduced-motion: reduce` there is no opening, nothing is hidden for an entrance, numbers do not count, nothing loops and the drawings show their final frame. The ticker becomes a still list.
- **Never stuck hidden:** waiting elements are hidden only when JavaScript runs (`js` on `<html>`) and motion is allowed. Content reached with Tab before it has been scrolled to appears at once.
- **Cheap properties:** the endless loops move only `transform` and `opacity` (the code drawing also `clip-path`); nothing that loops changes layout.
- **One pointer listener:** the cursor, magnetic buttons, picture and portrait tilt and the panel light all run from one delegated `pointermove` listener on the document, plus one animation-frame loop that stops when nothing is moving. Project cards re-rendered by the filters need no new listeners.

## Accessibility

- A skip link, visible focus rings, and meaningful `alt` text on every image.
- Every link and button is at least 44px tall on phones.
- Text contrast meets WCAG AA (see the colour table).
- The menu works with touch, mouse and keyboard. Escape closes it and returns focus to the button.
- Filter results and the copied email are announced through live status lines.
- The orbits, badges, ticker copies and drawings are `aria-hidden`; everything they show is also in the text of the page.

## Libraries

None. The page is HTML, CSS and plain JavaScript with no build step, so it runs on GitHub Pages as it is. The earlier GSAP and Three.js versions (with a 3D avatar) were removed in this redesign; they are in the Git history.
