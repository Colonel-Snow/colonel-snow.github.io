# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Vite dev server (default :5173) — see the `start` skill; run it in the background
npm run build    # tsc -b (project references) then vite build
npm run lint     # oxlint, NOT eslint — config in .oxlintrc.json
npm run preview  # serve the production build
```

There is no test framework in this project. Do not add test commands to docs or suggest running tests unless one is set up first. `npm run build` is the type check; run it and `npm run lint` to verify a change.

**PATH caveat:** this shell does not source `~/.zprofile`, so `node`/`npm` are missing until you prefix commands with `export PATH="/opt/homebrew/bin:$PATH";`.

**Deploy:** every push to `main` builds and publishes to GitHub Pages via [.github/workflows/deploy.yml](.github/workflows/deploy.yml). Pushing to `main` therefore publishes the site, so treat it as outward-facing. The repo is the user site `colonel-snow.github.io`, served from `/`, which is why [vite.config.ts](vite.config.ts) sets no `base` and absolute paths like `/resume/resume.tex` work. If the site ever moves to a project repo, both of those break. `dist/` is build output and stays gitignored.

**TypeScript settings that bite:** `verbatimModuleSyntax` (type-only imports must say `type`, as in `import { type Tab }`), `erasableSyntaxOnly` (no `enum`, `namespace`, or constructor parameter properties), and `noUnusedLocals`/`noUnusedParameters`, which make the build fail on unused code rather than just warn.

## Architecture

A personal portfolio site: Vite + React 19 + TypeScript, no router, no state library, no backend.

**Motion is the one animation dependency** (`motion`, imported from `motion/react`). Use it where CSS transitions can't do the job cleanly: layout morphs (something changing size or position) and exit animations. Keep plain CSS transitions for hover color, scale and opacity, and keep the STUDYING light in CSS, because versions drive it through `--rec-animation`. [MotionRoot](src/components/MotionRoot.tsx), mounted once in `App.tsx`, supplies `LazyMotion` (strict, with features loaded lazily from [motionFeatures.ts](src/components/motionFeatures.ts) as their own chunk), the shared `SPRING` from [motionConfig.ts](src/components/motionConfig.ts), and `reducedMotion="user"`. Animated elements use `m.*`, never `motion.*`; strict mode throws on the latter because it would pull the whole library into the main bundle. A layout morph needs its open state held in React (as with `data-open` on the corner cards), not a CSS `:hover`, because Motion animates on re-render. Children that would stretch with a resized box get `layout` too, so Motion keeps their shape. Users today: ExpandingDeck (the Work card), the map card in Home, and the gear menu's enter and exit.

**Navigation is a `useState` tab switch, not routes.** [src/App.tsx](src/App.tsx) holds a single `Tab` value (`home | work | foundations | gallery | resume`) and renders one page component per branch. Adding a page means two coordinated edits: extend the `Tab` union in [src/types.ts](src/types.ts), then add the render branch in `App.tsx`. A third is needed if it should be reachable — see below. There are no URLs per section, so deep links and the back button do not work. That is by design.

**Work is laid over Home, not swapped for it.** Home stays mounted, and `App` renders Work in a layer above it (`.app-layer--over`) only while `tab` is `work`. Home is `inert` underneath, and the page never scrolls. [useSwipeIntent](src/components/useSwipeIntent.ts) turns any wheel, trackpad, touch or Page Up/Down gesture into one intent, adding up a gentle swipe's travel and ignoring the trackpad's coasting. Going down, `navigate` sets `deckLaunching`, which has the closed deck place invisible stand-ins for its hidden tiles. On the next frame it shows Work, and every project card grows out of the Work card, matched by index. The deck never opens during this; its 2×2 opening is for hover only. Work has no backdrop: Home's photograph shows through, and Home fades out its name and overlay while `covered`. Going up, Work clears, the cards shrink back into the card, and the stand-ins are removed after `RETURN_MS`. The shared ids and timings are in [src/workTransition.ts](src/workTransition.ts). Every other page still swaps.

**Home and Work are linked by scroll.** Scrolling down on Home (wheel, swipe up, Page Down) opens Work, and scrolling up on Work returns, through [useScrollIntent](src/components/useScrollIntent.ts), which fires once per mount and ignores input for 700ms after a page appears. The two pages share a Motion `layoutId` (`work-card`): on Home it is the Work card's `ExpandingDeck`, on Work it is the `.work__plate` backdrop. So the card grows into the project page and shrinks back, and the same morph plays when Work is reached by clicking. `App` wraps each page in a keyed `m.div` inside `AnimatePresence`, and `.app-page` stacks every page in one grid cell, so the leaving page fades underneath while the arriving one grows over it. Work draws above Home (`z-index`), and leaves fast so the return reads as the card shrinking home.

**The page nav is the viewfinder menu, not the gear.** Home and Work receive `onNavigate`. Both render the shared [ViewfinderMenu](src/components/ViewfinderMenu.tsx), which lists `MENU` from [src/menu.ts](src/menu.ts) and calls `onNavigate`, and the shared [NavTools](src/components/NavTools.tsx) icon row in their top-right bracket (Home with its About/Work dropdown, Resume, LinkedIn). Home also calls it from the Work card (to `work`). A new page that should be reachable goes in that `MENU`, and if it should show the menu itself it needs `onNavigate` passed from `App.tsx`. Renaming or removing a tab id means updating those call sites too; the `Tab` type will flag them.

The floating gear in [src/components/VersionMenu.tsx](src/components/VersionMenu.tsx) switches *versions of the page on screen* and nothing else. It never lists pages, and `App` does not render it at all on pages with a single version.

Note that `foundations` and `gallery` currently have no entry point from the UI — they render if routed to but nothing navigates there.

**Shared pieces are layered: tokens, atoms, components, pages.** [src/components/](src/components/) holds what more than one page draws. An atom such as [TypedWord](src/components/TypedWord.tsx) is a small piece that knows nothing about its use. A component such as [ViewfinderMenu](src/components/ViewfinderMenu.tsx) composes atoms and owns its own behavior. A page (the stage) only places them and supplies the surface. Two rules hold at every layer. A shared piece never positions itself: the page passes a `className` for placement and styles only that. And it never sets colors: it draws in the `--color-hud*` ink of the surface it lands on, so Home's version blocks and Work's palette restyle it for free. Tunable sizes are public custom properties named after the block (`--viewfinder-menu-step`, `--expanding-deck-height`), read once into a private `--_` property with the default as fallback, so a parent's value wins. Variants are props that become data attributes (`phoneLayout` → `data-phone-layout`). When a page needs something another page already draws, extract it to this layer rather than copying its rules under a new prefix.

**Site controls sit outside the page.** `VersionMenu` (top centre; bottom centre on phones) (a gear button that opens a popover list of the current page's versions) renders inside `.site-controls` in `App.tsx`, as a sibling of `.app-shell` and never inside a page. They are `position: fixed` with `isolation: isolate`, so nothing a page does to stacking, layout, or palette can affect them. Keep new global chrome there, not inside a page.

**Versions are values, not pages.** A page can have several design versions (Home has `01` through `04`), switched by the gear in [src/components/VersionMenu.tsx](src/components/VersionMenu.tsx). A version is *not* a new page and *not* a new component. It is a block of custom properties at the foot of that page's stylesheet. `App` keeps the chosen version in its own state, falls back to the page's first version when the current choice doesn't exist on that page, and passes it down. The version the site opens on is `SITE_DEFAULT_VERSION` in [src/viewerPrefs.ts](src/viewerPrefs.ts); change it there to change what visitors see. The gear's "Open on NN by default" checkbox only stores a per-browser override in `localStorage`, for comparing versions locally, and never affects visitors. Its "Hide side menu" checkbox works the same way: `App` passes `menuHidden` to Home and Work, which pass it to `ViewfinderMenu` as `hidden`. The page spreads it onto a `data-version` attribute without ever branching on it, and CSS does the rest. Pages register their versions in `PAGE_VERSIONS` in `App.tsx`. A page with no entry there has one version, and the pill is not rendered for it.

Adding a version to Home is therefore two edits: copy a `.scene[data-version='NN']` block at the bottom of [src/pages/Home.css](src/pages/Home.css) and change the values, then add the id to `VERSIONS` in [src/pages/Home.versions.ts](src/pages/Home.versions.ts). No `.tsx` changes. The version-contract comment in `Home.css` lists the knobs: `--scene-inset-x/y`, the `--color-hud*` palette and `--shadow-hud`, `--name-*` and `--tagline-*` type, `--rec-animation`, `--corner-radius`, `--scrim-fill`, and the display knobs `--focus-display`, `--reticle-display`, `--lowered-display` and `--tagline-display`. Rules consume these knobs; version blocks supply them. Each version declares the full set rather than diffing against another, so any version can be deleted by deleting its block. When a version needs extra chrome rather than different values (04's AF reticle and lowered tagline in place of the focus frame), the markup is rendered for every version and a display knob in the version blocks decides whether it draws, so the component still never branches on the version. Each version also needs its own entries in the `min-width: 1024px` and `max-width: 720px` inset overrides at the very end of the file.

If a version ever needs different *markup* rather than different values, that is the point to branch inside the page component or extract a swappable region. It is still not a new page.

The version list lives in its own module rather than in `Home.tsx` because a component file that also exports constants loses React Fast Refresh, which would make every style tweak a full reload. The oxlint rule `react/only-export-components` enforces the same thing.

### Home is a camcorder viewfinder

[src/pages/Home.tsx](src/pages/Home.tsx) is the most involved page. Things to know before editing it:

- **The photo is one scene, not a version.** `SCENE` holds the sunset photograph and its framing data (`aspect`, `anchor`, `zoom`, `offsetY`), passed in as inline custom properties. Its typography (the gap for the gull) is keyed on `data-scene='day'` in `Home.css`. There used to be a second, night scene behind an exposure button; both were removed, and `src/assets/hero-aurora.jpg` is no longer imported.
- **`aspect` must match the image file**, and `offsetY` can only pan within the spare height that `zoom` creates, or the photo stops covering the frame.
- **Handheld drift runs outside React.** `useHandheldDrift` writes `--pointer-x`/`--pointer-y` directly onto the node on each animation frame, and stops itself once the motion settles. It is skipped on touch devices and under `prefers-reduced-motion`. Don't route this through state.
- **The iris animation runs once, from the class alone.** `scene--iris` is in the markup, so the blades close over the photo before it is ever shown.
- The name is split into two `<span>`s on purpose, so the gull in the sunset photo flies through the gap.

### Styling

[DESIGN.md](DESIGN.md) holds the visual language: the viewfinder concept, the three surfaces (photo, page, floating chrome), type voices, motion and accessibility rules, and known inconsistencies. Read it before designing or restyling anything. This section covers only the mechanics.

**Design tokens are the styling contract.** [src/styles/tokens.css](src/styles/tokens.css) defines the font stacks, the type scale (base 16px, 1.25 ratio, plus a fluid `--text-display`), weight, leading, tracking, the 4px-based spacing scale, borders, radii, a neutral color set with a `prefers-color-scheme: dark` override, the HUD/scrim/map colors used over photographs, the frosted `--color-chrome*` set used by the site controls, and z-index layers (`--layer-overlay`, `--layer-controls`). Everything else must reference these custom properties rather than hardcoding px/rem or hex values; a raw value in a component stylesheet is a bug. There are three established exceptions:

- Media-query breakpoints (`720px`, `1024px`), because custom properties can't be used in `@media`.
- Home's version blocks, which *redefine* the `--color-hud*` tokens within the scene.
- Home's drift distances.

[src/index.css](src/index.css) imports the tokens and applies them as element-level defaults (body type, `h1`–`h6`, the shared `.eyebrow` utility), so headings usually need no per-page type rules. The one typeface, Chakra Petch, is loaded from Google Fonts in [index.html](index.html), and all three font stacks lead with it.

**CSS is global, isolated only by naming.** Each component and page has a co-located plain `.css` file imported from its `.tsx`. No CSS modules, no CSS-in-JS. Isolation comes from a BEM-style block prefix per file (`.scene__`, `.work__`, `.resume__`, `.gallery__`, `.version-menu__`, `.viewfinder-menu__`, `.nav-tools__`, `.expanding-deck__`, `.typed-word__`), so new selectors must stay under their block prefix or they will leak. Component state is expressed with data attributes (`data-active`, `data-version`, `data-scene`) rather than modifier classes.

### Content

**Page content lives in module-level `const` arrays** inside each page file (`SCENE` and `STATUS` in [Home.tsx](src/pages/Home.tsx), `PROJECTS`/`SNAPSHOTS` in [src/pages/Work.tsx](src/pages/Work.tsx), `EXPERIENCE`/`EDUCATION`/`SKILLS` in [src/pages/Resume.tsx](src/pages/Resume.tsx), `PIECES` in [src/pages/Gallery.tsx](src/pages/Gallery.tsx), the scale tables in [src/pages/Foundations.tsx](src/pages/Foundations.tsx)). Content edits are data edits, not JSX edits.

**Home's `THUMBS` and Work's `PROJECTS` are matched by position.** Each thumbnail grows into the Work card at the same index, so reordering or swapping an image in one list means doing the same in the other, or a thumbnail will turn into the wrong project.

[Foundations.tsx](src/pages/Foundations.tsx) (the tab labelled "Typography & Components") is a living style guide that renders the token scales; if you change a token, update its entry there so the page stays truthful.

### Resume content is duplicated across two sources

The rendered resume in [src/pages/Resume.tsx](src/pages/Resume.tsx) and the LaTeX source in [public/resume/](public/resume/) hold the same career content in two formats, and the page links the `.tex` as a download. They are not generated from each other, so a wording or dates change in one must be mirrored in the other by hand.

There are two `.tex` files. `resume.tex` is the one the page links and the one `Resume.tsx` mirrors. `resume-2.tex` is a newer draft with a restyled header and an added Graduate Teaching Assistant role. It contains open `% TODO` notes (an assumed start date, an `[N]` headcount, a date collision with the ConstructConnect internship), and neither the page nor `Resume.tsx` reflects it yet.

### Placeholders still in the repo

- [Gallery.tsx](src/pages/Gallery.tsx) pulls images from `picsum.photos` by seed; these are stand-ins awaiting real artwork.
- `PROJECTS` in [Work.tsx](src/pages/Work.tsx) has real titles and images but placeholder summaries and tags. The cards don't link anywhere yet; each will open a case study. `SNAPSHOTS` reuses the project images until real stills exist.
- The `Play` item in Home's viewfinder menu is a non-interactive label until it has somewhere to go.
- `src/assets/hero-scene.jpg` and `hero-scene.png` are not imported anywhere. Home uses `hero-scene-2.jpeg`.
