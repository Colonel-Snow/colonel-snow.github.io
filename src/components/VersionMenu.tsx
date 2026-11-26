import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, m } from 'motion/react'
import './VersionMenu.css'

interface VersionMenuProps {
  /* The cuts the page on screen has, in the order the page lists them. */
  versions: string[]
  active: string
  onChange: (version: string) => void
  /* The version this page opens on, and whether that is this browser's
     own choice rather than the site's. */
  defaultVersion: string
  hasStoredDefault: boolean
  /* Store a version as this browser's default, or null to clear it. */
  onDefaultChange: (version: string | null) => void
  /* Whether the side menu is hidden, and the way to change it. */
  menuHidden: boolean
  onMenuHiddenChange: (hidden: boolean) => void
}

/*
  The gear: switches between versions of the page being looked at, and
  nothing else. It is deliberately not a page nav — that is the viewfinder
  menu inside Home. App only mounts this when the current page actually has
  more than one cut, so it is absent rather than empty everywhere else.
*/
function VersionMenu({
  versions,
  active,
  onChange,
  defaultVersion,
  hasStoredDefault,
  onDefaultChange,
  menuHidden,
  onMenuHiddenChange,
}: VersionMenuProps) {
  const isDefault = active === defaultVersion

  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }

    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }

    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [open])

  return (
    <div className="version-menu" ref={rootRef}>
      <button
        type="button"
        className="version-menu__toggle"
        aria-label={open ? 'Close version menu' : 'Open version menu'}
        aria-expanded={open}
        aria-controls="version-menu-panel"
        onClick={() => setOpen((wasOpen) => !wasOpen)}
      >
        <svg
          className="version-menu__gear"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
      </button>

      {/*
        Mounted only while open, so it can animate out as well as in. The
        8px drop is the --space-2 step; Motion needs it as a number.
      */}
      <AnimatePresence>
        {open && (
          <m.nav
            id="version-menu-panel"
            className="version-menu__panel"
            aria-label="Page versions"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
          >
            <ul className="version-menu__list">
              {versions.map((version) => (
                <li key={version}>
                  <button
                    type="button"
                    className="version-menu__button"
                    data-active={version === active}
                    aria-current={version === active ? 'true' : undefined}
                    onClick={() => {
                      onChange(version)
                      setOpen(false)
                    }}
                  >
                    Version {version}
                  </button>
                </li>
              ))}
            </ul>

            {/*
              Opens this browser on the version on screen. Unchecking clears
              the choice and falls back to the site's default, so the box
              can't be unchecked while showing the site default itself.
            */}
            <label className="version-menu__default">
              <input
                type="checkbox"
                checked={isDefault}
                disabled={isDefault && !hasStoredDefault}
                onChange={(event) =>
                  onDefaultChange(event.target.checked ? active : null)
                }
              />
              Open on {active} by default
            </label>
            <label className="version-menu__default">
              <input
                type="checkbox"
                checked={menuHidden}
                onChange={(event) => onMenuHiddenChange(event.target.checked)}
              />
              Hide side menu
            </label>
          </m.nav>
        )}
      </AnimatePresence>
    </div>
  )
}

export default VersionMenu
