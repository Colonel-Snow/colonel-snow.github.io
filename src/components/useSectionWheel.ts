import { useEffect, type RefObject } from 'react'

/* How far a gesture has to travel before it counts, and how long the wheel
   must be still before the next gesture can start. A trackpad keeps sending
   coasting events after the fingers lift; waiting for quiet stops that
   momentum from carrying on into a second section. */
const GESTURE_THRESHOLD = 16
const QUIET_MS = 220

/*
  One wheel or trackpad gesture moves exactly one section, however gentle
  or hard. CSS snapping alone picks the *nearest* section when a gesture
  ends, so a gentle swipe snaps back to where it started; this commits to
  the direction instead.

  Touch is left to native scrolling and CSS snapping, which already behave
  this way on phones. Horizontal gestures pass through untouched, so a
  sideways-scrolling strip inside a section keeps working.
*/
export function useSectionWheel(
  scrollerRef: RefObject<HTMLElement | null>,
  enabled: boolean,
) {
  useEffect(() => {
    const scroller = scrollerRef.current
    if (!enabled || !scroller) return

    let travel = 0
    let locked = false
    let quietTimer = 0

    function onWheel(event: WheelEvent) {
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
      event.preventDefault()

      window.clearTimeout(quietTimer)
      quietTimer = window.setTimeout(() => {
        travel = 0
        locked = false
      }, QUIET_MS)

      if (locked) return
      travel += event.deltaY
      if (Math.abs(travel) < GESTURE_THRESHOLD) return

      locked = true
      const page = scroller!.clientHeight
      const current = Math.round(scroller!.scrollTop / page)
      const last = Math.round(scroller!.scrollHeight / page) - 1
      const next = Math.min(last, Math.max(0, current + Math.sign(travel)))
      const reduced = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches
      scroller!.scrollTo({
        top: next * page,
        behavior: reduced ? 'auto' : 'smooth',
      })
    }

    scroller.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      window.clearTimeout(quietTimer)
      scroller.removeEventListener('wheel', onWheel)
    }
  }, [scrollerRef, enabled])
}
