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
import NavTools from '../components/NavTools'
import { workTileLayoutId } from '../workTransition'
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

const THUMB_LAYOUT_IDS = THUMBS.map((_, i) => workTileLayoutId(i))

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
  /* A line about the place, shown over the card while it is open. */
  note?: string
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
  note,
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
      >
        {/*
          Pin lives inside the map's own frame so it stays put on the map.
          Every child that would otherwise stretch with the box (the grid,
          the pin) is a layout element too, so Motion holds its shape.
        */}
        <m.span layout className="scene__map-view" aria-hidden="true">
          <span className="scene__map-land" />
          <m.span
            layout
            className="scene__map-pin"
            style={{ left: pinX, top: pinY }}
          />
        </m.span>
        <m.span layout className="scene__map-grid" aria-hidden="true" />
        {/*
          The note, set just above the pin. The map is always centred on the
          point it marks (focus equals pin), so the pin sits at the middle of
          this box and the note can anchor there, above the grid lines rather
          than under them. Real text, so screen readers get it; only its
          showing and hiding is visual.
        */}
        {note && (
          <m.span layout className="scene__card-note">
            {note}
          </m.span>
        )}
      </m.div>
      <p className="scene__card-labels">
        <span>{place}</span>
        <span>{region}</span>
      </p>
    </div>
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
  /*
    True while the Work view is opening over this page or closing back into
    it. The deck stays closed (opening it is the hover's job), but every
    thumbnail gets a place on the card to grow from or shrink into.
  */
  deckLaunching?: boolean
  /*
    True while the Work view is laid over this page. Work has no backdrop of
    its own, so the photograph shows through behind it; everything drawn on
    the photograph steps out of the way.
  */
  covered?: boolean
}

function Home({
  onNavigate,
  version = '01',
  menuHidden = false,
  deckLaunching = false,
  covered = false,
}: HomeProps) {
  const sceneRef = useRef<HTMLElement>(null)
  // Whether the Work card's deck is open: on mouse hover or keyboard focus.
  const [deckOpen, setDeckOpen] = useState(false)

  const scene = SCENE

  useHandheldDrift(sceneRef)

  /* The iris opens on first paint from the class alone, so the picture is
     never shown before the blades close over it. */

  return (
    <section
      className="scene scene--iris"
      data-version={version}
      data-covered={covered}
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
          <NavTools active="home" onNavigate={onNavigate} />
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
          mapAspect={520 / 360}
          // Kenai, on the west shore of the Kenai Peninsula, where it meets
          // Cook Inlet: about (281, 221) on the 520 x 360 map.
          pinX="54%"
          pinY="61.5%"
          zoom={2.2}
          hoverZoom={1.5}
          focusX="54%"
          focusY="61.5%"
          note="Dipnetting with my Dad :)"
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
            /* Closed for the hand-off even when hovered, so clicking the
               card launches the cards exactly as scrolling does: dealt one
               after another from a single pile, not from the open grid. */
            open={deckOpen && !deckLaunching}
            launching={deckLaunching}
            tileLayoutIds={THUMB_LAYOUT_IDS}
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
