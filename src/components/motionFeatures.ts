/*
  Motion's layout-animation features, in their own module so they can be
  loaded as a separate chunk after first paint. ExpandingDeck imports this
  lazily; nothing else should import it directly.
*/
import { domMax } from 'motion/react'

export default domMax
