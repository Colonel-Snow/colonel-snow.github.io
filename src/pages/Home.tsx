import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { m } from 'motion/react'
import sunsetImg from '../assets/hero-scene-2.jpeg'
import alaskaMap from '../assets/alaska.png'
import stadiumThumb from '../assets/image 12.png'
import constructConnectThumb from '../assets/image 9.png'
import uafThumb from '../assets/image 16.png'
import aiCaringThumb from '../assets/image 15.png'
import { type Tab } from '../types'
import TypedWord from '../components/TypedWord'
import ExpandingDeck from '../components/ExpandingDeck'
import ViewfinderMenu from '../components/ViewfinderMenu'
import './Home.css'

/*
  The photograph. Its framing: `aspect` must match the file, `anchor` is how
  far down it the name sits, and `zoom`/`offsetY` place the subject.
  `offsetY` may only pan as far as the zoom's spare height allows, or the
  photo stops covering the frame. How the name is spaced and nudged sideways
  is typography, so it lives in Home.css keyed on the scene's id.
*/
const SCENE = {
  id: 'day',
  src: sunsetImg,
  aspect: 1215 / 864,
  anchor: '24.2%',
  zoom: 1.08,
  offsetY: '0%',
  alt: 'A figure in a fishing hat raises a hand to a gull against an orange sunset on the Kenai River.',
}

/*
  Case study thumbnails for the Work card. The first is the cover shown at
  rest; on hover all four tile two by two, in reading order.
*/
const THUMBS = [
  stadiumThumb, // Mercedes-Benz Stadium
  constructConnectThumb, // ConstructConnect
  uafThumb, // UAF
  aiCaringThumb, // AI CARING
]

/*
  The line under the name. 04 sets it into the top edge of its inner
  viewport instead, so it is drawn in two places and each version shows one.
*/
function Tagline() {
  return (
    <>
      A designer with 3+ years across <strong>enterprise SaaS</strong>,{' '}
      <strong>EdTech</strong>, <strong>AI</strong> and <strong>IoT</strong>,
      making complex systems feel seamless
    </>
  )
}

/* What the status light types out in turn: the things on the go right now. */
const STATUS = ['Studying', 'Researching', 'Designing', 'Teaching']

/* Autofocus points: one inside the metering ring, four around it. */
const AF_POINTS = ['center', 'top', 'right', 'bottom', 'left'] as const

const LINKEDIN_URL = 'https://www.linkedin.com/in/kernellsnow'

interface LocationCardProps {
  /* The place the pin marks, and the region whose map is shown. */
  place: string
  region: string
  map: string
  /* Where the place falls on that map, as a share of its width and height. */
  pinX: string
  pinY: string
  /* The map file's own width / height, so it is never stretched to fit. */
  mapAspect: number
  /* How far the map is enlarged, and the point held at the card's centre. */
  zoom?: number
  /* Pulled back to this while the card is hovered and the box opens up. */
  hoverZoom?: number
  focusX?: string
  focusY?: string
}

function LocationCard({
  place,
  region,
  map,
  pinX,
  pinY,
  mapAspect,
  zoom = 1,
  hoverZoom = zoom,
  focusX = '50%',
  focusY = '50%',
}: LocationCardProps) {
  // Open on mouse hover: the box grows and the map pulls back. Held in
  // state, not :hover, so Motion sees the change and springs it.
  const [open, setOpen] = useState(false)

  return (
    <div
      className="scene__card scene__card--bl"
      data-open={open}
      onPointerEnter={(event) => {
        if (event.pointerType !== 'touch') setOpen(true)
      }}
      onPointerLeave={() => setOpen(false)}
    >
      <m.div
        layout
        className="scene__map"
        style={
          {
            '--map-src': `url(${map})`,
            '--map-aspect': mapAspect,
            '--map-zoom': zoom,
            '--map-zoom-out': hoverZoom,
            '--map-focus-x': focusX,
            '--map-focus-y': focusY,
          } as CSSProperties
        }
        aria-hidden="true"
      >
        {/*
          Pin lives inside the map's own frame so it stays put on the map.
          Every child that would otherwise stretch with the box (the grid,
          the pin) is a layout element too, so Motion holds its shape.
        */}
        <m.span layout className="scene__map-view">
          <span className="scene__map-land" />
          <m.span
            layout
            className="scene__map-pin"
            style={{ left: pinX, top: pinY }}
          />
        </m.span>
        <m.span layout className="scene__map-grid" />
      </m.div>
      <p className="scene__card-labels">
        <span>{place}</span>
        <span>{region}</span>
      </p>
    </div>
  )
}

/*
  The three corner controls are drawn as a digital camera's own menu
  glyphs: solid silhouettes with details knocked out, no outlines, so they
  read at a glance at 24px.

  Home: a house with a square window cut out and three speed lines off its
  side, the way a camera marks its home or auto mode.
*/
function HomeIcon() {
  return (
    <svg
      className="scene__icon"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M8.5 1.2 16.4 8.4V22.5H.6V8.4ZM6 11.6h5v5H6Z"
      />
      <path
        d="M17.6 12.4l5.2 6.4M17.6 16l4 4.9M17.6 19.6l2.4 2.9"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

/*
  Resume: a memory card, clipped at the top-left corner, with its four
  contacts knocked out of the solid body.
*/
function SdCardIcon() {
  return (
    <svg
      className="scene__icon"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M8.6 1H17.5A2.5 2.5 0 0 1 20 3.5v17a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 20.5V5.6ZM8.9 4.6h1.5v3.6H8.9ZM11.4 3.2h1.5v5h-1.5ZM13.9 3.2h1.5v5h-1.5ZM16.4 3.2h1.5v5h-1.5Z"
      />
    </svg>
  )
}

/*
  LinkedIn: the round version of the brand mark, a solid disc with "in" cut
  out of it. Solid with the detail knocked out, like its neighbours.
*/
function LinkedInIcon() {
  return (
    <svg
      className="scene__icon"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 0a12 12 0 1 0 0 24a12 12 0 1 0 0-24ZM7.05 5.05a1.55 1.55 0 1 0 0 3.1a1.55 1.55 0 1 0 0-3.1ZM5.55 9.25h3v8.95h-3ZM10.1 9.25h2.9v1.3c.5-.9 1.6-1.6 3.1-1.6 2.6 0 3 1.8 3 4.1v5.15h-3v-4.6c0-1.1-.1-2.3-1.4-2.3s-1.7 1-1.7 2.3v4.6h-2.9Z"
      />
    </svg>
  )
}

/*
  Work, for the Home dropdown: a stack of frames, the front one solid with
  its picture knocked out and the two behind reduced to their exposed edges,
  the way a camera marks its playback roll.
*/
function WorkIcon() {
  return (
    <svg
      className="scene__icon"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path fillRule="evenodd" clipRule="evenodd" d="M1 3.5h15v11H1ZM3 5.5v7h11v-7Z" />
      <path
        d="M18.6 6.4V17.6H4M21.8 9.6V20.8H7.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="square"
      />
    </svg>
  )
}

/*
  About: a raised hand mid-wave, solid, with the gaps between the fingers
  knocked out and a motion arc either side.
*/
function WaveIcon() {
  return (
    <svg
      className="scene__icon"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <g transform="rotate(-24 12 13)">
        <rect x="7.2" y="10" width="10.6" height="11" rx="4.2" />
        <rect x="7.2" y="4.2" width="2.3" height="9" rx="1.15" />
        <rect x="9.9" y="2.4" width="2.3" height="10" rx="1.15" />
        <rect x="12.6" y="3" width="2.3" height="10" rx="1.15" />
        <rect x="15.3" y="5.2" width="2.3" height="8" rx="1.15" />
        <path
          d="M9.4 17.6 4.9 12.4"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
      </g>
      <path
        d="M2.2 7.6a6 6 0 0 1 2.6-4.4M20.6 17.2a6 6 0 0 1-2.4 4.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

/*
  Drifts the scene against the pointer, as though the frame were held rather
  than fixed. Deliberately outside React: this writes two custom properties
  straight onto the node on each animation frame, where routing it through
  state would re-render the page sixty times a second. The loop also parks
  itself once the motion has settled instead of spinning forever.
*/
function useHandheldDrift(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const node = ref.current
    if (!node) return
    // A drifting backdrop is a vestibular trigger, and touch has no pointer.
    if (!window.matchMedia('(hover: hover)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let targetX = 0
    let targetY = 0
    let currentX = 0
    let currentY = 0
    let frame = 0

    function tick() {
      const deltaX = targetX - currentX
      const deltaY = targetY - currentY
      currentX += deltaX * 0.07
      currentY += deltaY * 0.07
      node!.style.setProperty('--pointer-x', currentX.toFixed(4))
      node!.style.setProperty('--pointer-y', currentY.toFixed(4))

      if (Math.abs(deltaX) < 0.0005 && Math.abs(deltaY) < 0.0005) {
        frame = 0
        return
      }
      frame = requestAnimationFrame(tick)
    }

    function wake() {
      if (frame === 0) frame = requestAnimationFrame(tick)
    }

    function onPointerMove(event: PointerEvent) {
      targetX = (event.clientX / window.innerWidth) * 2 - 1
      targetY = (event.clientY / window.innerHeight) * 2 - 1
      wake()
    }

    function onPointerLeave() {
      targetX = 0
      targetY = 0
      wake()
    }

    window.addEventListener('pointermove', onPointerMove)
    document.addEventListener('pointerleave', onPointerLeave)
    return () => {
      if (frame !== 0) cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [ref])
}

interface HomeProps {
  /* The viewfinder's way out to the rest of the site. */
  onNavigate: (tab: Tab) => void
  /*
    Which cut of the chrome to draw. Passed straight through to a data
    attribute and never branched on: the component does not know what a
    version means, which is what lets a new one be added in CSS alone.
  */
  version?: string
  /* Leaves the side menu out, from the gear's checkbox. */
  menuHidden?: boolean
}

function Home({ onNavigate, version = '01', menuHidden = false }: HomeProps) {
  const sceneRef = useRef<HTMLElement>(null)
  // Whether the Work card's deck is open: on mouse hover or keyboard focus.
  const [deckOpen, setDeckOpen] = useState(false)
  // Whether the Home control's dropdown (About, Work) is showing.
  const [homeMenuOpen, setHomeMenuOpen] = useState(false)

  const scene = SCENE

  useHandheldDrift(sceneRef)
  /*
    Work is the next section down. As soon as this one starts scrolling
    away, the Work card's deck opens, so the projects are already spread
    out as their section slides up into view.
  */
  const [scrollingAway, setScrollingAway] = useState(false)
  useEffect(() => {
    const node = sceneRef.current
    if (!node) return
    const observer = new IntersectionObserver(
      ([entry]) => setScrollingAway(entry.intersectionRatio < 0.97),
      { threshold: [0, 0.97] },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  /* The iris opens on first paint from the class alone, so the picture is
     never shown before the blades close over it. */

  return (
    <section
      className="scene scene--iris"
      data-version={version}
      ref={sceneRef}
      data-scene={scene.id}
      style={
        {
          '--photo-aspect': scene.aspect,
          '--photo-anchor': scene.anchor,
          '--photo-zoom': scene.zoom,
          '--photo-offset-y': scene.offsetY,
        } as CSSProperties
      }
    >
      {/*
        The photo and the name share a box so the name tracks the gull at
        every viewport shape, rather than lining up at one aspect ratio only.
      */}
      <div className="scene__plate">
        <img className="scene__image" src={scene.src} alt={scene.alt} />
        <div className="scene__scrim" aria-hidden="true" />

        <header className="scene__titles">
          {/* Split so the gull flies through the gap in the name. */}
          <h1 className="scene__name">
            <span>Kernell</span>
            <span>Snow</span>
          </h1>
          <p className="scene__tagline">
            <Tagline />
          </p>
        </header>
      </div>

      {/* A patch of screen texture that trails the pointer. */}
      <div className="scene__glass" aria-hidden="true" />

      <div className="scene__hud">
        <div className="scene__bracket scene__bracket--tl">
          <div className="scene__status">
            <p className="scene__rec">
              <span className="scene__rec-dot" aria-hidden="true" />
              <TypedWord words={STATUS} suffix="..." />
            </p>
          </div>
        </div>

        <div className="scene__bracket scene__bracket--tr">
          {/*
            Each control is its glyph plus a label folded away beside it. On
            hover or keyboard focus the label unfolds, and since the row is
            anchored to the right edge, the glyph slides over to make room.
          */}
          <div className="scene__tools">
            {/*
              Home opens a dropdown of the pages under it rather than
              navigating, since this is already the home page. Pointer hover
              opens it, a click or Enter toggles it, Escape or leaving
              closes it.
            */}
            <div
              className="scene__tool-group"
              onPointerEnter={(event) => {
                if (event.pointerType !== 'touch') setHomeMenuOpen(true)
              }}
              onPointerLeave={() => setHomeMenuOpen(false)}
              onKeyDown={(event) => {
                if (event.key === 'Escape') setHomeMenuOpen(false)
              }}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) {
                  setHomeMenuOpen(false)
                }
              }}
            >
              <button
                type="button"
                className="scene__tool"
                onClick={() => setHomeMenuOpen((current) => !current)}
                aria-expanded={homeMenuOpen}
                aria-controls="scene-home-menu"
                data-open={homeMenuOpen}
              >
                <HomeIcon />
                <span className="scene__tool-label">
                  <span>Home</span>
                </span>
              </button>
              <ul
                id="scene-home-menu"
                className="scene__dropdown"
                data-open={homeMenuOpen}
              >
                {/* No About page yet, so it is a label, like Play. */}
                <li>
                  <span className="scene__dropdown-item" aria-disabled="true">
                    <WaveIcon />
                    About
                  </span>
                </li>
                <li>
                  <button
                    type="button"
                    className="scene__dropdown-item"
                    onClick={() => onNavigate('work')}
                    tabIndex={homeMenuOpen ? 0 : -1}
                  >
                    <WorkIcon />
                    Work
                  </button>
                </li>
              </ul>
            </div>
            <button
              type="button"
              className="scene__tool"
              onClick={() => onNavigate('resume')}
              aria-label="Open resume"
            >
              <SdCardIcon />
              <span className="scene__tool-label">
                <span>Resume</span>
              </span>
            </button>
            <a
              className="scene__tool"
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn profile (opens in a new tab)"
            >
              <LinkedInIcon />
              <span className="scene__tool-label">
                <span>LinkedIn</span>
              </span>
            </a>
          </div>
        </div>

        {/* The AF reticle that 04 draws in place of the focus frame. */}
        <div className="scene__reticle" aria-hidden="true">
          <span className="scene__reticle-arc scene__reticle-arc--left" />
          <span className="scene__reticle-box" />
          <span className="scene__reticle-arc scene__reticle-arc--right" />
        </div>

        {/* 04 also sets the tagline lower, over the subject. */}
        <p className="scene__lowered-tagline">
          <Tagline />
        </p>

        <div className="scene__frame" aria-hidden="true">
          {AF_POINTS.map((point) => (
            <span key={point} className={`scene__af scene__af--${point}`} />
          ))}
        </div>


        <ViewfinderMenu
          className="scene__menu"
          active="home"
          onNavigate={onNavigate}
          hidden={menuHidden}
        />

        <span className="scene__corner scene__corner--bl" aria-hidden="true" />
        <span className="scene__corner scene__corner--br" aria-hidden="true" />

        <LocationCard
          place="Kenai"
          region="Alaska"
          map={alaskaMap}
          mapAspect={450 / 360}
          pinX="54%"
          pinY="70%"
          zoom={2.2}
          hoverZoom={1.5}
          focusX="54%"
          focusY="66%"
        />

        <button
          type="button"
          className="scene__card scene__card--br scene__card--button"
          onClick={() => onNavigate('work')}
          onPointerEnter={(event) => {
            // A tap would open it only to navigate away; hover is the cue.
            if (event.pointerType !== 'touch') setDeckOpen(true)
          }}
          onPointerLeave={() => setDeckOpen(false)}
          onFocus={() => setDeckOpen(true)}
          onBlur={() => setDeckOpen(false)}
        >
          <ExpandingDeck
            images={THUMBS}
            open={deckOpen || scrollingAway}
          />
          <span className="scene__card-labels">
            <span>Work &amp;</span>
            <span>Projects</span>
          </span>
        </button>
      </div>
    </section>
  )
}

export default Home
