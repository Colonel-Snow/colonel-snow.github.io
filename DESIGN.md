# DESIGN.md

The visual language of this portfolio: what it should feel like, and the rules that produce that feel. [CLAUDE.md](CLAUDE.md) covers the mechanics (where tokens live, how versions are wired). This file covers the intent behind them. Read it before designing or restyling anything.

Values below are named by token. The source of truth is [src/styles/tokens.css](src/styles/tokens.css). If this file and the tokens disagree, the tokens win and this file is out of date.

## Concept: a camcorder viewfinder

The site is seen through a camera. Home is a full-bleed photograph with recording chrome laid over it: a live status light, corner brackets, a focusing screen with AF points, and a grid-map readout. The rest of the site is quieter content pages that keep traces of the same instrument, like monospace readouts, frame corners and numbered shots.

Three ideas run through every decision:

1. **It is an instrument, not decoration.** Every piece of chrome should look like it does something on a real camera. Brackets mark the frame, the ring meters the light, the tally light shows what's live. If a flourish has no camera equivalent, it probably doesn't belong.
2. **Mechanism over ornament.** Motion copies how hardware moves. The iris blades rotate as they retract. The REC light blinks in hard steps. The frame drifts as if hand-held. Avoid generic fades and bounces.
3. **Quiet until wanted.** Tools for looking at the work, like the site menu and the version switch, sit at 45% opacity and come up on hover or focus. They are not part of the work and shouldn't compete with it.

## Surfaces

Every element sits on one of three surfaces, and each surface has its own color rules. Decide which one you are on before choosing a color.

| Surface | Where | Color source | Follows light/dark mode? |
|---|---|---|---|
| **Photo** | Home | `--color-hud*`, `--color-scrim`, `--color-map-*`, `--shadow-hud` | No. These colors sit on a photograph, not on the page background. |
| **Page** | Resume, Foundations, Gallery, and Work (with a fixed dark palette set in its own block) | `--color-bg`, `--color-text`, `--color-text-muted`, `--color-border`, `--color-accent` | Yes, via `prefers-color-scheme` |
| **Floating chrome** | Gear menu, version pill | `--color-chrome*` backing, `--color-hud*` ink, `--blur-chrome`, `--shadow-chrome` | No. It carries its own dark, blurred backing so it stays legible over both a photo and a light page. |

A section may override the page tokens **inside its own block** to set a local mood. Gallery does this with a warm cream "vintage shop" palette, and Home's version blocks do it for the HUD palette. Override tokens that way, scoped to the block. Never introduce new one-off colors in rules.

## Typography

**One typeface: Chakra Petch** (400–700, loaded from Google Fonts in [index.html](index.html)). Its squared-off, technical letterforms are what make the HUD read as equipment lettering. All three stacks, `--font-sans`, `--font-display` and `--font-mono`, lead with it. The stacks differ only in fallbacks and in the *role* they signal:

- `--font-sans`: body copy and interface text.
- `--font-display`: viewfinder titles, menu items, HUD labels.
- `--font-mono`: readouts such as timecodes, project numbers and metadata lines. Pair it with `font-variant-numeric: tabular-nums` when digits change in place.

Scale: base 16px, 1.25 ratio, `--text-xs` (12) through `--text-6xl` (72), plus fluid `--text-display` (`clamp(30px, 4.5vw, 60px)`) for the hero name.

Type has two voices, and they shouldn't be mixed:

- **The instrument voice** (HUD, menus, labels, tags) is UPPERCASE with tracking opened up: `--tracking-wide` (0.04em) for labels and `--tracking-wider` (0.12em) for viewfinder lettering, at medium or semibold weight. This is how equipment stencils a label.
- **The page voice** (headings, body) uses sentence case and tight headings (`--tracking-tight`, `--leading-tight`/`--leading-snug`, semibold). Body text is `--leading-normal`, and long-form blocks use `--leading-relaxed` with a measure of about 46–54ch.

The `.eyebrow` utility (12px, semibold, uppercase, wide, muted) is the bridge between the two voices: an instrument-voice label above a page-voice heading. Use it to open every content page.

Heading defaults come from [src/index.css](src/index.css): `h1` 60px, `h2` 36px, `h3` 24px. Most pages need no per-page heading rules.

## Color

**Page neutrals** (light / dark):

| Token | Light | Dark |
|---|---|---|
| `--color-bg` | `#ffffff` | `#121214` |
| `--color-text` | `#1a1a1e` | `#f2f2f4` |
| `--color-text-muted` | `#6b6b73` | `#9a9aa3` |
| `--color-border` | `#e5e4e7` | `#2a2a2f` |
| `--color-accent` | `#3b3bff` | `#8f8fff` |

Use the accent sparingly. Today it appears only on Resume links. Most hierarchy comes from muted versus full text, not from color.

**HUD ink** is white at several strengths: full for text, `-line` (88%) for hairlines, `-dim` (78%) for secondary text, and `-veil` (28%) for filled or hovered chrome. The only hue on the photo surface is `--color-hud-rec` red, and it is used for the REC dot and nothing else. Legibility over the photograph comes from `--shadow-hud` on text and a light scrim (`--color-scrim`, 12% black), not from panels behind the type.

## Space, layout, shape

- **Spacing** uses a 4px base: `--space-1` (4) through `--space-10` (128). Compose larger distances from tokens with `calc()` (for example `calc(var(--space-10) + var(--space-7))`) rather than adding new values.
- **Content pages** are a single centered column with generous vertical padding (`--space-9`/`--space-10` top and bottom). Widths: Resume and Foundations 720px, Gallery 1280px. Work is the exception: a viewfinder locked to one screen (the card images take up whatever height is left), with a side menu, a sideways-scrolling reel of project cards, and a Snapshots row. Its overlay is Home's at version 02, not a lookalike: the same insets, brackets, foot corners and menu position, so the chrome stays put when you move between the two pages and only the contents change. The cards and stills sit inside the space the overlay leaves.
- **Breakpoints:** `720px` (phone), `1024px` (desktop, where Home's chrome moves further in from the edges). Gallery additionally uses 800px and 480px for its grid.
- **Lines are hairlines.** Use `--border-thin` (1px) for structure. `--border-thick` (2px) is for focus rings.
- **Brackets, not boxes.** Frames are drawn as open corners: a bordered element with two sides set to `transparent`. Use this instead of closed rectangles whenever something should read as "in frame".
- **Radii:** `--radius-md` (8px) for cards and thumbnails, `--radius-lg` (16px) for floating panels, `--radius-pill` for toggles, tags and the REC lozenge. HUD brackets stay square, except where a version sets `--corner-radius`.

## Components

**Photo surface (Home)**

- *Bracket*: an open-corner hairline frame. The top-left one holds the status line; the top-right one holds the tools in a row.
- *Status line* (top left): a 12px red dot that glows (`box-shadow` in the same red) beside a live status word in title case that types itself out letter by letter with a trailing "...", holds about 2s, deletes and types the next: Studying..., Researching..., Designing..., Teaching... (`TypedWord`). The line keeps its height while empty, so nothing jumps between words. Screen readers get the whole list once; reduced motion holds on Studying. The dot's animation comes from the version.
- *Tools*: three 28px glyphs drawn like a digital camera's own menu icons, solid silhouettes with details knocked out and no outlines: Home (a house with a square window and three speed lines), Resume (an SD card with a clipped corner and four contacts) and LinkedIn (the round brand mark, a solid disc with "in" cut out). No background. They sit in a horizontal row, 24px apart, in the top-right bracket. Each has its label folded away beside it, with no tooltip: on hover or keyboard focus the label unfolds, and because the row is anchored to the right, the glyph slides left to make room. Home doesn't navigate, since it's the current page. It opens a dropdown of the pages under it: About (a waving hand, inactive until the page exists) and Work (a stack of frames, the front one solid with its picture knocked out). Both are drawn in the same glyph style at 24px. The row is the shared NavTools component and sits in the top-right bracket on both Home and Work. Off Home, clicking Home goes home. The dropdown has the frosted floating-chrome backing, so it stays readable over a photograph or a pale project image.
- *Viewfinder menu* (shared with Work, `ViewfinderMenu`): a vertical uppercase stack on the left midline, its labels lined up with the frame's corner brackets, items one step apart (64px, 48px on phones). The active item is one size up (16px against 14px), bold and full ink; the rest are dimmed. Hover brightens an item and nudges it 8px right, into the frame. An item with nowhere to go is a plain label, not a button. On phones Work lays it flat in a row.
- *AF reticle* (version 04, in place of the focusing screen): a 96px ring broken into four segments, with 48° gaps at the top, bottom and sides, and a 32px tick running out from each side gap. Either side sit two tracking brackets. Each bracket is a slice of a ring as tall as the bracket, so it bows out like a parenthesis; it breaks for 24px at the middle and has a short serif at each end turning inward. Strokes are the overlay's 1px hairline in full ink. It drifts with the focus frame's travel. Phones show only the ring, at 64px with 16px ticks, because the brackets would land on the menu.
- *Lowered tagline* (version 04): the tagline drops from under the name to about a third of the way down, centred over the subject above the reticle, in full ink with its key words bold, sized to hold two lines (20px at most). Phones put it back under the name.
- *Focusing screen*: a solid `-line` metering circle at the center with five autofocus points, one inside the circle and one at the middle of each edge of the focus box. Each point is a bracket pair with a small veil-filled square between. Phones drop the left and right points, which would land on the menu. The circle and brackets are full ink at 2px.
- *Corner cards*: an 8px-radius thumbnail with a pair of labels under it, split to opposite ends. The labels are always shown, not revealed on hover. Nothing sits between the two cards on the bottom edge. The map card masks a coastline PNG with flat `--color-map-land` color under a 32px grid. Its pin marks Kenai, on the Kenai Peninsula at Cook Inlet. While it is open, a note in the floating-chrome pill sits inside the map just above the pin: "Dipnetting with my Dad :)". On mouse hover it grows upward to 144px and pulls the map back on the same spring as the work card, so both corners move as a pair. The work card (`ExpandingDeck`) shows only its cover at rest. On mouse hover or keyboard focus it grows to the open map's height (144px), the cover glides into the top-left cell, and the other three tiles scale and fade into a 2×2 grid, staggered 50ms apart, all on one spring (0.5s, slight bounce). Touch devices see only the cover.

**Page surface**

- *Intro*: `.eyebrow`, then `h1`, then a muted body paragraph at `--text-md`, relaxed leading, about 48ch.
- *Project card* (Work): an image over a dark panel, outlined in a hairline, with an uppercase title, filled pill tags and a mono summary. Cards sit in a reel that snaps one card at a time, and the frame cuts off the next card on purpose so it's clear the reel scrolls.
- *Mono meta line*: 12px mono, uppercase, wide, muted, with items split to opposite ends.
- *Tag*: pill outline in `--color-border`, 12px uppercase muted text.
- *Section title* (Resume): small uppercase muted label with a hairline rule under it.

**Floating chrome**

- *Gear toggle*: a 32px circle at the top centre of the screen (the bottom centre on phones, between the corner cards). On hover the gear turns 90° and the button scales to 1.1. It opens a panel that drops 8px into place over 0.18s and fades back out the same way when closed. Under the version list, set off by a hairline, a small checkbox reads "Open on NN by default" for the version on screen; it is checked and full ink when that version is the default. A second checkbox, "Hide side menu", removes the viewfinder menu for review; both are stored per browser.
- *Version pill*: a segmented pill. The active segment has a solid HUD-white fill with dark text. Use tabular figures so the widths don't shift.

## Motion

- **Layout morphs** (something changing size or position as a group) use Motion springs, never resizing grid tracks or heights frame by frame. Everything else stays a plain CSS transition.
- **Hover transitions** are short and plain: 0.15–0.2s `ease` for color and scale, and 0.35–0.4s for rotation and size changes (gear, map). Hover scale stays small: 1.05 for list items, 1.1–1.15 for icon buttons.
- **The iris** opens Home: a six-blade hexagonal `clip-path` that rotates as it opens, over 0.9s `cubic-bezier(0.16, 1, 0.3, 1)`. The HUD follows at 1.05s, the way a viewfinder wakes after the lens.
- **Screen glow**: a 256px pool of scanlines and soft light (`screen` blend) trails the pointer on the same eased position as the drift, so the viewfinder reads as a screen. It's hidden on touch and under reduced motion.
- **Home to projects**: scrolling down on Home grows the Work card into the full-screen project page on the shared spring, while Home fades out over 0.45s. The project page's overlay and reel fade in 0.3s later, once the backdrop has landed. Scrolling up reverses it: the project page clears in 0.15s and its card shrinks back into the corner as Home fades in. Clicking the card or WORK plays the same morph.
- **Handheld drift**: layers move against the pointer by different amounts (photo 16×10px, focus frame 6×4px, brackets fixed to the glass), which reads as depth. It is written directly to CSS variables, never through React state.
- **REC light**: version 01 blinks in hard steps (`steps(1)`, 1.4s), like a warning light. Version 02 pulses smoothly (3.2s), like a tally lamp.
- **Required:** every animation and transition is turned off under `prefers-reduced-motion: reduce`. Pointer-driven effects only run on `(hover: hover)` devices. Any new motion must follow both rules.

## Accessibility

- **Focus ring:** `outline: var(--border-thick) solid` in the surface's ink (`--color-hud` on photo and chrome surfaces), offset `--space-1`. Inset it (negative offset) inside tight lists. Always use `:focus-visible`.
- Icon-only buttons need an `aria-label` that names the result ("Open resume"). Links that leave the site say so ("opens in a new tab").
- Decorative chrome (brackets, ticks, ring, map) is `aria-hidden`. Photographs get alt text that describes the scene, not "hero image".
- Toggles expose their state with `aria-pressed`, `aria-expanded` or `aria-current`. Styling keys off `data-active`.

## Versions of Home

Versions are alternative design directions for the same markup, set entirely by token values (see [CLAUDE.md](CLAUDE.md)). They are the place to explore a direction without forking the page.

| | 01 — camcorder | 02 — glass | 03 — spec sheet | 04 — AF reticle |
|---|---|---|---|---|
| Ink | pure `#ffffff` | warm off-white `#f7f4f0`. Lines are about a third fainter. | as 02 | as 03 |
| Name / tagline | semibold, tracked wider. Tagline is full ink. | semibold, tracked wider. Tagline is regular and dimmed. | as 02 | as 03 |
| Edge inset (mobile / base / desktop) | 16 / 24 / 64×48 | 16 / 24 / 32×24, close to the browser edge | as 02 | as 03 |
| Corners | square | `--radius-lg` | as 02 | as 03 |
| Scrim | flat 12% wash | edge vignette, so the subject stays clear | as 02 | as 03 |
| REC | hard blink | soft pulse | as 02 | as 03 |
| Center reticle | focusing screen | focusing screen | focusing screen | AF reticle, with the tagline above it |

The difference between them: 01 is equipment chrome, and 02 is the same instrument drawn as if it were lens glass with a coating. Pure white on a photograph reads as a screenshot. A slightly warm white reads as part of the optics. 03 began as a spec sheet of skill badges along the bottom edge; those were retired, so it currently draws exactly as 02. 04 is 03 with the focus frame swapped for a video camera's AF reticle, and the tagline lowered to sit above it.

## Designing something new

1. **Pick the surface** (photo, page or floating chrome), and with it the color set.
2. **Start from the tokens.** If a value you need is missing, add a token and a matching entry in [Foundations.tsx](src/pages/Foundations.tsx) rather than writing a raw value.
3. **Borrow the viewfinder language at the right strength.** Home commits to it fully. Work takes most of it: brackets around the whole view, the same side menu, a dark ground. Resume, Foundations and Gallery take only a trace: uppercase meta lines and the occasional bracket.
4. **Give it a mechanical reason.** Ask what a camera would do here.
5. **Respect reduced motion and focus-visible** from the first commit.

## Known inconsistencies

These exist in the code today. Fix them, or update this file, when you touch the area.

- The Foundations type table labels H1 as `--text-4xl` (48) and H3 as `--text-2xl` (30), but [index.css](src/index.css) renders `h1` at 60px and `h3` at 24px.
- `--font-extrabold` (800) is defined, but Chakra Petch is only loaded up to 700, and `font-synthesis: none` means 800 renders as 700.
- Some raw values remain in stylesheets:
  - **Gallery** — its cream background and mat colors, `4px`/`2px`, `clamp(1.5rem…)` padding, and its shadows.
  - **Resume** — the section rule's `1px`.
  - **The version pill** — the active text's `#121214`.
- `--color-accent` has no role defined beyond Resume links.
