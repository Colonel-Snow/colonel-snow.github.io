import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, m } from 'motion/react'
import MotionRoot from './components/MotionRoot'
import VersionMenu from './components/VersionMenu'
import { useSwipeIntent } from './components/useSwipeIntent'
import { RETURN_MS } from './workTransition'
import { type Tab } from './types'
import {
  SITE_DEFAULT_VERSION,
  readDefaultVersion,
  readMenuHidden,
  writeDefaultVersion,
  writeMenuHidden,
} from './viewerPrefs'
import Home from './pages/Home'
import { VERSIONS as HOME_VERSIONS } from './pages/Home.versions'
import Work from './pages/Work'
import Foundations from './pages/Foundations'
import Gallery from './pages/Gallery'
import Resume from './pages/Resume'
import './App.css'

/*
  Which pages have more than one cut of themselves. Each page exports its own
  list, so App never has to know what a version means or how many exist — it
  only routes the choice back in. Pages absent here have a single version and
  show no gear.
*/
const PAGE_VERSIONS: Partial<Record<Tab, string[]>> = {
  home: HOME_VERSIONS,
}

/*
  Home and Work aren't swapped like the other pages. Home stays mounted, and
  Work is laid over it, so moving between them never reloads Home: the
  gesture opens the Work card's deck in place, then Work grows out of it.
*/
const isHomeOrWork = (tab: Tab) => tab === 'home' || tab === 'work'

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function App() {
  const [tab, setTab] = useState<Tab>('home')
  /*
    The default each page opens on: this browser's stored choice if there
    is one, otherwise the site's. Only Home has versions today, and the site
    opens on Home, so its default is also the starting version.
  */
  const [storedDefaults, setStoredDefaults] = useState<
    Partial<Record<Tab, string>>
  >(() => {
    const home = readDefaultVersion('home')
    return home ? { home } : {}
  })
  const [version, setVersion] = useState(
    () => storedDefaults.home ?? SITE_DEFAULT_VERSION,
  )

  // Whether the side menu is hidden, toggled from the gear.
  const [menuHidden, setMenuHiddenState] = useState(readMenuHidden)

  function setMenuHidden(hidden: boolean) {
    writeMenuHidden(hidden)
    setMenuHiddenState(hidden)
  }

  function setDefaultVersion(next: string | null) {
    writeDefaultVersion(tab, next)
    setStoredDefaults((current) => {
      const updated = { ...current }
      if (next === null) delete updated[tab]
      else updated[tab] = next
      return updated
    })
  }

  // Whether Home's deck is set up for the hand-off to or from Work.
  const [deckLaunching, setDeckLaunching] = useState(false)
  // True while a hand-off is under way, so a second gesture can't stack.
  const handingOff = useRef(false)
  const handOffTimer = useRef(0)
  const handOffFrame = useRef(0)
  useEffect(
    () => () => {
      window.clearTimeout(handOffTimer.current)
      cancelAnimationFrame(handOffFrame.current)
    },
    [],
  )

  function navigate(next: Tab) {
    if (handingOff.current || next === tab) return
    window.clearTimeout(handOffTimer.current)

    // Home to Work: straight into the expansion, with no stop to open the
    // deck (that is the hover's). The deck sets up a launch point on the
    // card for every thumbnail, and on the next frame, once those are on
    // the page to measure, Work appears and each grows into its card.
    if (tab === 'home' && next === 'work') {
      setDeckLaunching(true)
      handingOff.current = true
      handOffFrame.current = requestAnimationFrame(() => {
        handOffFrame.current = requestAnimationFrame(() => {
          handingOff.current = false
          setTab('work')
        })
      })
      return
    }

    // Work to Home: Work clears and its cards shrink back into the card,
    // whose launch points are cleared once they have landed. Nothing is
    // locked meanwhile: swiping straight back down cancels the clean-up
    // (the timer is cleared above) and launches from the same points.
    if (tab === 'work' && next === 'home') {
      setTab('home')
      if (prefersReducedMotion()) {
        setDeckLaunching(false)
        return
      }
      handOffTimer.current = window.setTimeout(
        () => setDeckLaunching(false),
        RETURN_MS,
      )
      return
    }

    // Arriving at Work from another page, the card is there to land into.
    setDeckLaunching(next === 'work')
    setTab(next)
  }

  /* Scrolling down on Home opens Work; scrolling up on Work closes it. The
     page itself never scrolls. */
  useSwipeIntent({
    onDown: tab === 'home' ? () => navigate('work') : undefined,
    onUp: tab === 'work' ? () => navigate('home') : undefined,
  })

  const onHomeOrWork = isHomeOrWork(tab)

  const versions = PAGE_VERSIONS[tab]
  /*
    Versions are numbered per page, so a selection made on one page may not
    exist on the next. Fall back to the first rather than passing a version
    the page cannot draw.
  */
  const activeVersion =
    versions && versions.includes(version) ? version : versions?.[0] ?? '01'
  /* Home stays mounted under Work, so it keeps its own version rather than
     following the page on top. */
  const homeVersion = HOME_VERSIONS.includes(version)
    ? version
    : HOME_VERSIONS[0]

  return (
    <MotionRoot>
      {/*
        Pages overlap while one leaves and the next arrives, crossfading.
        Home and Work count as one page here: Work is a layer over Home,
        so moving between them never remounts Home.
      */}
      <div className="app-shell">
        <AnimatePresence initial={false}>
          <m.div
            /* One key for Home and Work, so moving between them never
               remounts the page. */
            key={onHomeOrWork ? 'home-work' : tab}
            className="app-page"
            data-tab={onHomeOrWork ? 'home-work' : tab}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
          >
            {onHomeOrWork && (
              <>
                {/* Inert under Work, so focus and screen readers can't
                    wander into the page behind it. */}
                <div className="app-layer" inert={tab === 'work'}>
                  <Home
                    onNavigate={navigate}
                    version={homeVersion}
                    menuHidden={menuHidden}
                    deckLaunching={deckLaunching}
                    covered={tab === 'work'}
                  />
                </div>
                <AnimatePresence>
                  {tab === 'work' && (
                    <m.div
                      key="work"
                      className="app-layer app-layer--over"
                      /* Clears quickly on the way out, so what's seen is
                         the cards shrinking back into Home's deck. */
                      exit={{ opacity: 0, transition: { duration: 0.15 } }}
                    >
                      <Work onNavigate={navigate} menuHidden={menuHidden} />
                    </m.div>
                  )}
                </AnimatePresence>
              </>
            )}
            {tab === 'foundations' && <Foundations />}
            {tab === 'gallery' && <Gallery />}
            {tab === 'resume' && <Resume />}
          </m.div>
        </AnimatePresence>
      </div>

      {/*
        Master control. A sibling of the page, never a child of it, so no
        page can capture it in a stacking context, inherit palette overrides
        onto it, or shift it by changing its own layout. It switches versions
        only — navigating between pages is the viewfinder menu's job.
      */}
      <div className="site-controls">
        {versions && versions.length > 1 && (
          <VersionMenu
            versions={versions}
            active={activeVersion}
            onChange={setVersion}
            defaultVersion={storedDefaults[tab] ?? SITE_DEFAULT_VERSION}
            hasStoredDefault={storedDefaults[tab] !== undefined}
            onDefaultChange={setDefaultVersion}
            menuHidden={menuHidden}
            onMenuHiddenChange={setMenuHidden}
          />
        )}
      </div>
    </MotionRoot>
  )
}

export default App
