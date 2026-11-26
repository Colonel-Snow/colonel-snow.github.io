import { AnimatePresence, m } from 'motion/react'
import { SPRING } from './motionConfig'
import './ExpandingDeck.css'

interface ExpandingDeckProps {
  /* Thumbnails in reading order. The first is the cover shown at rest. */
  images: string[]
  /* Open shows every thumbnail tiled two by two; closed shows the cover. */
  open: boolean
  /* Shared with another element so Motion can morph one into the other,
     e.g. the deck growing into a full-screen page. */
  layoutId?: string
}

/* How far apart the incoming tiles start, in seconds. */
const STAGGER = 0.05

/*
  A stack of thumbnails that opens into a grid. Closed, the cover fills the
  box; open, the box grows and the cover glides into the first cell while
  the others arrive into theirs. Motion's layout animation does the morph:
  CSS lays out both states, and Motion animates between them with transforms,
  so nothing is resized frame by frame and no image is re-cropped mid-move.

  It relies on MotionRoot above it for the shared spring and the animation
  features. It owns no hover logic: whoever places it decides when it is
  open, which keeps it usable from a button, a link or a keyboard focus
  alike. Sizes are public custom properties; colors come from the surface
  it sits on.
*/
function ExpandingDeck({ images, open, layoutId }: ExpandingDeckProps) {
  const [cover, ...rest] = images

  return (
    <m.span
      layout
      layoutId={layoutId}
      className="expanding-deck"
      data-open={open}
      aria-hidden="true"
    >
      <m.span layout className="expanding-deck__tile">
        <m.img layout src={cover} alt="" />
      </m.span>
      <AnimatePresence initial={false} mode="popLayout">
        {open &&
          rest.map((src, i) => (
            <m.span
              key={src}
              layout
              className="expanding-deck__tile"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{
                opacity: 1,
                scale: 1,
                transition: { ...SPRING, delay: (i + 1) * STAGGER },
              }}
              exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.15 } }}
            >
              <m.img layout src={src} alt="" />
            </m.span>
          ))}
      </AnimatePresence>
    </m.span>
  )
}

export default ExpandingDeck
