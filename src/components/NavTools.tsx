import { useId, useState } from 'react'
import { type Tab } from '../types'
import './NavTools.css'

const LINKEDIN_URL = 'https://www.linkedin.com/in/kernellsnow'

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
      className="nav-tools__icon"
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
      className="nav-tools__icon"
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
      className="nav-tools__icon"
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
      className="nav-tools__icon"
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
      className="nav-tools__icon"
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

interface NavToolsProps {
  /* The page on screen. On Home, the Home control opens its dropdown
     rather than navigating; elsewhere a click goes home. */
  active: Tab
  onNavigate: (tab: Tab) => void
  /* Placement only. Where the row sits is the page's call, not the row's. */
  className?: string
}

/*
  The site's corner navigation: Home (with a dropdown of the pages under
  it), Resume and LinkedIn, drawn as camera menu glyphs. Each control is its
  glyph plus a label folded away beside it; on hover or keyboard focus the
  label unfolds, and since the row is anchored to its right edge, the glyph
  slides over to make room.

  Every page that shows the viewfinder renders this, so a change here lands
  everywhere at once. Like the other shared pieces it never positions
  itself and draws in the HUD ink of the surface it lands on.
*/
function NavTools({ active, onNavigate, className }: NavToolsProps) {
  // Whether the Home control's dropdown (About, Work) is showing.
  const [open, setOpen] = useState(false)
  // Home and Work can both be mounted at once, so each row needs its own id.
  const dropdownId = useId()
  const onHome = active === 'home'

  return (
    <div className={className ? `nav-tools ${className}` : 'nav-tools'}>
      {/*
        Pointer hover or keyboard focus opens the dropdown; Escape or
        leaving closes it. On Home a click toggles it, since this is already
        the home page; elsewhere a click goes home.
      */}
      <div
        className="nav-tools__group"
        onPointerEnter={(event) => {
          if (event.pointerType !== 'touch') setOpen(true)
        }}
        onPointerLeave={() => setOpen(false)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') setOpen(false)
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setOpen(false)
          }
        }}
      >
        <button
          type="button"
          className="nav-tools__tool"
          onClick={() =>
            onHome ? setOpen((current) => !current) : onNavigate('home')
          }
          onFocus={(event) => {
            if (event.currentTarget.matches(':focus-visible')) setOpen(true)
          }}
          aria-label={onHome ? undefined : 'Home'}
          aria-current={onHome ? 'page' : undefined}
          aria-expanded={open}
          aria-controls={dropdownId}
          data-open={open}
        >
          <HomeIcon />
          <span className="nav-tools__label">
            <span>Home</span>
          </span>
        </button>
        <ul id={dropdownId} className="nav-tools__dropdown" data-open={open}>
          {/* No About page yet, so it is a label, like Play. */}
          <li>
            <span className="nav-tools__dropdown-item" aria-disabled="true">
              <WaveIcon />
              About
            </span>
          </li>
          <li>
            <button
              type="button"
              className="nav-tools__dropdown-item"
              onClick={() => onNavigate('work')}
              aria-current={active === 'work' ? 'page' : undefined}
              tabIndex={open ? 0 : -1}
            >
              <WorkIcon />
              Work
            </button>
          </li>
        </ul>
      </div>
      <button
        type="button"
        className="nav-tools__tool"
        onClick={() => onNavigate('resume')}
        aria-label="Open resume"
      >
        <SdCardIcon />
        <span className="nav-tools__label">
          <span>Resume</span>
        </span>
      </button>
      <a
        className="nav-tools__tool"
        href={LINKEDIN_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="LinkedIn profile (opens in a new tab)"
      >
        <LinkedInIcon />
        <span className="nav-tools__label">
          <span>LinkedIn</span>
        </span>
      </a>
    </div>
  )
}

export default NavTools
