/*
  The site's shared motion settings, read by MotionRoot and by any component
  that times its own pieces against the same spring.
*/

/*
  One spring for layout morphs everywhere, so the corner cards, the deck and
  anything after them move with the same physical feel. A little bounce
  reads as physical without wobbling.
*/
export const SPRING = { type: 'spring', bounce: 0.18, duration: 0.5 } as const

/*
  Motion's animation features arrive as their own chunk after first paint,
  so the page doesn't wait on them; until they land, animated elements
  simply snap between states.
*/
export const loadMotionFeatures = () =>
  import('./motionFeatures').then((mod) => mod.default)
