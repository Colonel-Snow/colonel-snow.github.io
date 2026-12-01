/*
  The hand-off between Home and the Work view laid over it, shared by both
  so the ids on each side can't drift apart.

  Going down, Work appears over Home and each thumbnail grows out of the
  Work card into the project card at the same position; the deck itself
  stays closed, since opening it is the hover's job. Going up, the cards
  shrink back into the card.
*/
export function workTileLayoutId(index: number) {
  return `work-tile-${index}`
}

/*
  The lag between one card setting off and the next, in seconds, so they
  are laid down one after another rather than all at once.
*/
export const CARD_STAGGER = 0.08

/*
  How long Work gives the tiles to land after it appears. Until then the
  cards stop clipping, so a thumbnail growing out of the corner is seen the
  whole way rather than cut off at its card's edge.
*/
export const ARRIVAL_MS = 1000

/* How long the cards take to shrink back into the card before its launch
   points are cleared. */
export const RETURN_MS = 600
