/*
  The site's pages. This lives on its own rather than inside a nav component
  because no single control owns the list any more: the viewfinder menu in
  Home is the page nav, and the gear beside it switches versions of whatever
  page is showing.
*/
export type Tab = 'home' | 'work' | 'foundations' | 'gallery' | 'resume'
