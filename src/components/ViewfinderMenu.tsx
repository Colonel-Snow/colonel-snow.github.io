import { MENU } from '../menu'
import { type Tab } from '../types'
import './ViewfinderMenu.css'

interface ViewfinderMenuProps {
  /* The page on screen. Its item is drawn active. */
  active: Tab
  onNavigate: (tab: Tab) => void
  /* Placement only. Where the menu sits is the page's call, not the menu's. */
  className?: string
  /*
    How the menu lies on phones. `column` keeps the stack; `row` lays the
    items flat, for pages where a column on the left edge would sit across
    the content.
  */
  phoneLayout?: 'column' | 'row'
  /* Leaves the menu out entirely, e.g. while reviewing a layout without it. */
  hidden?: boolean
}

/*
  The site's page nav, drawn as a camcorder's viewfinder menu: a stack of
  uppercase items with the current page set brighter and bolder. Every page
  that shows the viewfinder renders this, so a change here lands everywhere
  at once.
*/
function ViewfinderMenu({
  active,
  onNavigate,
  className,
  phoneLayout = 'column',
  hidden = false,
}: ViewfinderMenuProps) {
  if (hidden) return null

  return (
    <nav
      className={className ? `viewfinder-menu ${className}` : 'viewfinder-menu'}
      aria-label="Viewfinder"
      data-phone-layout={phoneLayout}
    >
      <ul className="viewfinder-menu__list">
        {MENU.map(({ label, tab }) => (
          <li key={label}>
            {tab ? (
              <button
                type="button"
                className="viewfinder-menu__item"
                data-active={tab === active}
                aria-current={tab === active ? 'page' : undefined}
                onClick={() => onNavigate(tab)}
              >
                {label}
              </button>
            ) : (
              <span className="viewfinder-menu__item" aria-hidden="true">
                {label}
              </span>
            )}
          </li>
        ))}
      </ul>
    </nav>
  )
}

export default ViewfinderMenu
