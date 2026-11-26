import { type Tab } from './types'

/*
  The viewfinder's own menu, shared by every page that draws it so the list
  can't drift between them. Items with a `tab` navigate; `Play` has nowhere
  to go yet, so it stays a label rather than a button that does nothing.
*/
export const MENU: { label: string; tab?: Tab }[] = [
  { label: 'Play' },
  { label: 'Home', tab: 'home' },
  { label: 'Work', tab: 'work' },
]
