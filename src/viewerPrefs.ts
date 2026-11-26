import { type Tab } from './types'

/*
  The version each page opens on when nothing is stored. This is what
  visitors see; change it here to change the site's default for everyone.
*/
export const SITE_DEFAULT_VERSION = '02'

/*
  A per-browser override of that default, set from the gear's checkbox. It
  lives in localStorage, so it only changes what this browser opens on —
  useful while comparing versions, invisible to visitors. Storage can be
  missing or blocked (private windows, previews), so every access is
  guarded and a failure just means "no override".
*/
const key = (tab: Tab) => `portfolio:default-version:${tab}`

export function readDefaultVersion(tab: Tab): string | null {
  try {
    return window.localStorage.getItem(key(tab))
  } catch {
    return null
  }
}

export function writeDefaultVersion(tab: Tab, version: string | null) {
  try {
    if (version === null) window.localStorage.removeItem(key(tab))
    else window.localStorage.setItem(key(tab), version)
  } catch {
    // Storage unavailable: the choice lasts for this visit only.
  }
}

/*
  Whether the side menu is hidden, a per-browser viewing preference set from
  the gear while reviewing layouts. Same storage rules as above.
*/
const MENU_HIDDEN_KEY = 'portfolio:menu-hidden'

export function readMenuHidden(): boolean {
  try {
    return window.localStorage.getItem(MENU_HIDDEN_KEY) === 'true'
  } catch {
    return false
  }
}

export function writeMenuHidden(hidden: boolean) {
  try {
    if (hidden) window.localStorage.setItem(MENU_HIDDEN_KEY, 'true')
    else window.localStorage.removeItem(MENU_HIDDEN_KEY)
  } catch {
    // Storage unavailable: the choice lasts for this visit only.
  }
}
