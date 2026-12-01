import { useEffect, useRef } from 'react'

interface SwipeIntent {
  /* Called once per gesture that moves down: wheel, swipe up, Page Down. */
  onDown?: () => void
  /* Called once per gesture that moves up: wheel, swipe down, Page Up. */
  onUp?: () => void
}

/* How far a gesture has to travel before it counts. Wheel travel is added
   up across the whole gesture, so a gentle trackpad swipe made of many
   small events counts as readily as one big mouse-wheel notch. */
const WHEEL_THRESHOLD = 16
const SWIPE_THRESHOLD = 40
/* How long the wheel must be still before the next gesture can start. A
   trackpad keeps sending coasting events after the fingers lift; waiting
   for quiet stops that momentum from firing a second time. */
const QUIET_MS = 220
/* A trackpad's coast only ever fades. Movement that grows past this many
   times the last event's, by at least FRESH_MIN, is fingers pushing again,
   so it starts a new gesture without waiting for quiet. */
const FRESH_RATIO = 2
const FRESH_MIN = 8

/*
  Turns a scroll gesture into a single intent, for full-screen views that
  don't scroll themselves but change instead. Nothing is scrolled: the
  gesture is read and the callback decides what happens.

  Horizontal wheel movement is ignored, so a sideways-scrolling strip keeps
  its trackpad swipes. Callbacks are read through a ref, so passing new ones
  on each render never re-arms the listeners.
*/
export function useSwipeIntent(intent: SwipeIntent) {
  const intentRef = useRef(intent)
  useEffect(() => {
    intentRef.current = intent
  })

  useEffect(() => {
    let travel = 0
    let locked = false
    let lastDelta = 0
    let quietTimer = 0
    let touchStartY: number | null = null

    function fire(direction: 'down' | 'up') {
      const callback =
        direction === 'down' ? intentRef.current.onDown : intentRef.current.onUp
      callback?.()
    }

    function onWheel(event: WheelEvent) {
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return

      // A new push during the previous gesture's coast: it reversed, or it
      // grew where a coast would only fade. Count it as its own gesture.
      const delta = event.deltaY
      const reversed =
        lastDelta !== 0 && Math.sign(delta) !== Math.sign(lastDelta)
      const grew =
        Math.abs(delta) >= FRESH_MIN &&
        Math.abs(delta) > Math.abs(lastDelta) * FRESH_RATIO
      lastDelta = delta
      if (locked && (reversed || grew)) {
        locked = false
        travel = 0
      }

      window.clearTimeout(quietTimer)
      quietTimer = window.setTimeout(() => {
        travel = 0
        locked = false
        lastDelta = 0
      }, QUIET_MS)

      if (locked) return
      travel += event.deltaY
      if (Math.abs(travel) < WHEEL_THRESHOLD) return
      locked = true
      fire(travel > 0 ? 'down' : 'up')
    }

    function onTouchStart(event: TouchEvent) {
      touchStartY = event.touches[0]?.clientY ?? null
    }

    function onTouchEnd(event: TouchEvent) {
      if (touchStartY === null) return
      const moved =
        touchStartY - (event.changedTouches[0]?.clientY ?? touchStartY)
      touchStartY = null
      if (moved > SWIPE_THRESHOLD) fire('down')
      else if (moved < -SWIPE_THRESHOLD) fire('up')
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'PageDown') fire('down')
      else if (event.key === 'PageUp') fire('up')
    }

    window.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.clearTimeout(quietTimer)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [])
}
