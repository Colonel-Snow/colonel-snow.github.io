import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, m } from 'motion/react'
import MotionRoot from './components/MotionRoot'
import VersionMenu from './components/VersionMenu'
import { useSectionWheel } from './components/useSectionWheel'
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
  Home and Work aren't swapped like the other pages: they are two
  full-screen sections of one page, stacked and snapping, so the visitor
  scrolls from one to the other. Navigating to either scrolls to it, and
  `tab` follows whichever is on screen.
*/
const SECTIONS: Tab[] = ['home', 'work']
const isSection = (tab: Tab) => SECTIONS.includes(tab)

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

  const scrollerRef = useRef<HTMLDivElement>(null)
  const sectionRefs = useRef<Partial<Record<Tab, HTMLDivElement | null>>>({})
  // A section to scroll to once the sections have mounted, when navigating
  // to one from a page that isn't a section (e.g. Resume to Work).
  const pendingSection = useRef<Tab | null>(null)

  function navigate(next: Tab) {
    if (isSection(next) && isSection(tab)) {
      sectionRefs.current[next]?.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      })
      return
    }
    if (isSection(next)) pendingSection.current = next
    setTab(next)
  }

  const onSections = isSection(tab)
  // One swipe, one section, however gentle.
  useSectionWheel(scrollerRef, onSections)
  useEffect(() => {
    if (!onSections) return
    const target = pendingSection.current
    pendingSection.current = null
    if (target) sectionRefs.current[target]?.scrollIntoView()

    // Whichever section fills most of the screen is the current tab, so the
    // menus mark it and the gear shows its versions.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setTab((entry.target as HTMLElement).dataset.section as Tab)
          }
        }
      },
      { root: scrollerRef.current, threshold: 0.5 },
    )
    for (const node of Object.values(sectionRefs.current)) {
      if (node) observer.observe(node)
    }
    return () => observer.disconnect()
  }, [onSections])

  const versions = PAGE_VERSIONS[tab]
  /*
    Versions are numbered per page, so a selection made on one page may not
    exist on the next. Fall back to the first rather than passing a version
    the page cannot draw.
  */
  const activeVersion =
    versions && versions.includes(version) ? version : versions?.[0] ?? '01'
  /* Home stays mounted while Work is on screen, so it keeps its own
     version rather than following the page in view. */
  const homeVersion = HOME_VERSIONS.includes(version)
    ? version
    : HOME_VERSIONS[0]

  return (
    <MotionRoot>
      {/*
        Pages overlap while one leaves and the next arrives, crossfading.
        Home and Work count as one page here, so moving between them is a
        scroll, not a swap.
      */}
      <div className="app-shell">
        <AnimatePresence initial={false}>
          <m.div
            /* One key for both sections, so scrolling between them never
               remounts the page. */
            key={onSections ? 'sections' : tab}
            className="app-page"
            data-tab={onSections ? 'sections' : tab}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
          >
            {onSections && (
              <div className="app-sections" ref={scrollerRef}>
                <div
                  className="app-section"
                  data-section="home"
                  ref={(node) => {
                    sectionRefs.current.home = node
                  }}
                >
                  <Home
                    onNavigate={navigate}
                    version={homeVersion}
                    menuHidden={menuHidden}
                  />
                </div>
                <div
                  className="app-section"
                  data-section="work"
                  ref={(node) => {
                    sectionRefs.current.work = node
                  }}
                >
                  <Work onNavigate={navigate} menuHidden={menuHidden} />
                </div>
              </div>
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
