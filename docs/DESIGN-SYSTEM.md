# Design system

How this portfolio looks, moves and behaves, and why. Every value below lives once, as a token in `:root` at the top of [`style.css`](../style.css). Components use the tokens, never raw values.

## Direction

An editorial dark page set in a serif. Large light headlines, small mono details, hairlines and plenty of space, under a soft, multi-coloured ambient light that changes from section to section. Bright colour and movement are saved for a few moments:

1. **The portrait in an arch:** my photo in an arched frame, multiplied into a soft mint wash, inside three orbits that carry the stack I work in (Java, Spring, SQL, AI), with dots travelling round them. Two glass badges with my best hackathon results float beside it.
2. **The name,** which rises out of line masks once the page opens.
3. **The commit log:** a year of my real GitHub contributions as a heatmap.
4. **The project rows:** a real screenshot in a browser frame, or a small animated drawing of what the project does.

The layout and the motion were inspired by Sushmita Dasari's portfolio. Its code was only studied, not copied: everything here is written for this site, in its own colours and with its own content.

## Colour

| Role | Token | Value | Use |
| --- | --- | --- | --- |
| Page | `--bg` | `#0B0D12` | the page |
| Band | `--bg-2` | `#0F131A` | the bottom of cards and panels |
| Surface | `--surface` | `#131821` | cards, panels, the heatmap |
| Raised | `--surface-2` | `#1A202B` | browser bars, chat bubbles in drawings |
| Text | `--text` | `#F2F4F6` | headings and body (17.6 : 1 on the page, 16.1 on a card) |
| Secondary | `--text-2` | `#A7B0BC` | lead text, descriptions (8.9 : 1, 8.1 on a card) |
| Muted | `--muted` | `#858E9B` | labels, meta (5.9 : 1, 5.4 on a card) |
| Accent | `--accent` | `#42E8C5` | what you can act on, or the one figure that matters |
| Accent light | `--accent-hi` | `#7DF0D7` | hover of the accent, the busiest heatmap days |
| Warning | `--warn` | `#F08A7E` | only inside the project drawings (a low trust score, a safety floor) |
| Lines | `--line`, `--line-2` | text at 8% and 14% | hairlines between and around things |

### Ambient light

Six colours are used only as light, at low opacity, behind the content, like an aurora on a dark sky. They are stored as RGB triplets so they can be used at any opacity (`rgb(var(--c-cyan) / 0.1)`).

| Token | Value | Sections that use it |
| --- | --- | --- |
| `--c-cyan` | `#22D3EE` | hero, numbers, activity, skills, experience |
| `--c-purple` | `#A78BFA` | hero, about, projects, contact |
| `--c-blue` | `#3B82F6` | hero, about, projects, experience |
| `--c-pink` | `#F472B6` | hero (a trace), recognition, contact |
| `--c-emerald` | `#34D399` | activity, skills |
| `--c-amber` | `#FBBF24` | numbers, recognition |

- Each section has its own pair (`--tint-a`, `--tint-b`): two large radial glows at 5–10% opacity, on alternating sides. They reach 8rem past their section, so neighbours blend.
- The hero has four still glows (cyan, violet, blue, a trace of pink) and three large orbs that drift over 40–56 seconds. Only their `transform` changes; they pause off screen and stay still with reduced motion.
- On desktop a soft light follows the mouse, slowly, in the colours of the section in the middle of the screen.
- **All of it sits under the content.** `main` is isolated, and the light layers have `z-index: -1` inside it, so text and cards are never tinted.
- **Contrast is measured, not assumed:** with the text hidden, the background under every text run was captured and compared with its colour. Every text run meets AA (lowest 4.95 : 1), including the award text over its outlined numeral, which has a soft halo in the card's colour. The pointer light sits under the cards and cannot reach their text; on the bare page, text still meets AA with the light at full strength. Cyan and emerald are the brightest colours, so Activity and Skills glow a little less.

Rules:

- **One accent for the interface.** Teal marks the primary actions, the current filter, the current section in the navigation, the italic word in each headline and the key figures. It never fills a large area. The six ambient colours never colour text or controls. They appear only in the light, in the hover glow on project pictures, and as a gradient on primary buttons: teal into cyan, sliding towards violet on hover.
- **Text on teal is dark** (`--on-accent`), because white on `#42E8C5` fails contrast. Dark text stays above 7 : 1 across the whole button gradient.
- **Depth comes from surface steps and hairlines,** with soft light behind; no neon, no rainbow gradients.

## Type

Both families are served from `fonts/` (Latin subset, SIL Open Font License). The styles used on the first screen are preloaded.

- **Inria Serif** for everything people read. Headlines are light (300) with tight tracking; one word in each is italic and teal.
- **IBM Plex Mono**, small, for anything machine-like: section numbers, labels, technology tags, counts, captions and the ticker.
- Sizes are fluid with `clamp()`, from the 11px mono labels to the hero name (up to 128px).
- Numbers use `tabular-nums`, so count-ups never change width.

## Space and layout

- **Content width** 1200px. `--edge` keeps every section, the header and the footer on the same left and right lines.
- **Sections** breathe with `--section-space`, fluid from 80px to 160px.
- **Mobile first.** Breakpoints:

  | Width | Change |
  | --- | --- |
  | 40rem (640px) | skill panels go to two columns |
  | 48rem (768px) | numbers in three columns, award and contact cards in rows, heatmap totals in four |
  | 64rem (1024px) | hero split (text and portrait), project rows side by side, alternating; About and Experience in two columns |
  | 72rem (1152px) | the full navigation replaces the Menu button |

## Components

- **Header:** sticky; transparent over the hero, frosted once you scroll. It slides away while you scroll down and returns when you scroll up, or when it gets keyboard focus. Below 72rem the links sit behind a Menu button and open as a full-screen menu that grows from the button as a circle.
- **Hero:** a pill with a pulsing dot, a mono eyebrow, the name in two masked lines, a short intro, two buttons (magnetic towards the pointer) and three text links. A ticker of my results runs along the bottom.
- **Portrait:** an arch (`border-radius` as half an ellipse) with a thin ring, the photo multiplied into a mint wash, a sheen and a slight 3D tilt that follow the pointer, a "Fig. 01" caption, two corner marks and two floating badges. The labels sit still on three rings while a dashed ring and two dots travel round; only transforms move, so this runs on the compositor.
- **Numbers:** six figures that count up once, each on a hairline.
- **Section heads:** a mono number and name, then a large headline.
- **Heatmap:** my public GitHub calendar as a snapshot (`data/contributions.json`, refreshed every day by `tools/sync-profile-data.mjs` in a GitHub Actions workflow), with a year, six months or 90 days, four totals and a readout. It is one keyboard stop; the arrow keys move between days.
- **Project rows:** built from the `projects` array in `script.js`. A visual on one side (a screenshot in a browser frame, or a CSS drawing), the story on the other: number and kind, title, description, up to three figures, technologies, links and a folded screenshot gallery.
- **Skill panels:** a skill that a project on this page proves is a button; hovering, focusing or tapping it shows where I used it. Other skills are dashed and quiet.
- **Award cards:** a large outlined numeral behind each result.
- **Timeline and certificates:** experience and education on a line that draws itself, with the certificates in a sticky card beside it.
- **Contact:** a three-line masked headline, the email as the primary button, a copy button, and three cards.
- **Project pictures (hover):** a 1px light runs along the border, cyan where the pointer is, fading through violet and a trace of pink. The picture lifts on a soft shadow that shifts with the pointer, and its screenshot zooms to 104%. With a mouse and motion allowed, it also tilts up to 5° towards the pointer and settles back slowly when the pointer leaves. Only the picture tilts; the text beside it stays flat and readable.
- **Small interactions:** text links draw an underline from the left on hover, technology tags lift 2px with a faint cyan edge, and buttons and filters shrink slightly when pressed. Project buttons, the contact buttons and the hero buttons are magnetic (at most 10px).
- **Cursor:** with a mouse or trackpad (and motion allowed), a glowing teal dot and a ring that trails it like the orbits. The ring changes with what is under it:
  - a teal ring over links
  - a wide, soft disc over buttons
  - a large violet ring with a cyan glow over project pictures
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
- **Cheap properties:** the endless loops move only `transform` and `opacity` (the code drawing also `clip-path`); nothing that loops changes layout. The ambient orbs are gradients, not `filter: blur()`, so they cost no blur work.
- **One pointer listener:** the cursor, the pointer light, magnetic buttons, picture and portrait tilt and the panel light all run from one delegated `pointermove` listener on the document, plus one animation-frame loop that stops when nothing is moving. Project cards re-rendered by the filters need no new listeners.

## Accessibility

- A skip link, visible focus rings, and meaningful `alt` text on every image.
- Every link and button is at least 44px tall on phones.
- Text contrast meets WCAG AA (see the colour table).
- The menu works with touch, mouse and keyboard. Escape closes it and returns focus to the button.
- Filter results and the copied email are announced through live status lines.
- The orbits, badges, ticker copies and drawings are `aria-hidden`; everything they show is also in the text of the page.

## Libraries

None. The page is HTML, CSS and plain JavaScript with no build step, so it runs on GitHub Pages as it is. The earlier GSAP and Three.js versions (with a 3D avatar) were removed in this redesign; they are in the Git history.
