import { useEffect, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import './TypedWord.css'

interface TypedWordProps {
  /* The words to type through, first shown first. */
  words: string[]
  /* Typed after each word as part of it, e.g. "..." for a live status.
     Left out of what screen readers hear. */
  suffix?: string
}

/* Per-letter pace, and how long a finished word holds, in milliseconds. */
const TYPE_MS = 80
const DELETE_MS = 45
const HOLD_MS = 1800

type Phase = 'typing' | 'holding' | 'deleting'

/*
  A status word that types itself out, holds, deletes, and types the next,
  the way a live readout updates. It starts with
  the first word already typed, so the first paint reads complete.

  Only the visible letters change; screen readers get the whole list once,
  as a sentence, instead of every keystroke. Under reduced motion it shows
  the first word and nothing moves.
*/
function TypedWord({ words, suffix = '' }: TypedWordProps) {
  const reduceMotion = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [count, setCount] = useState(words[0].length + suffix.length)
  const [phase, setPhase] = useState<Phase>('holding')

  const word = words[index] + suffix

  useEffect(() => {
    if (reduceMotion || words.length < 2) return

    let id: number
    if (phase === 'holding') {
      id = window.setTimeout(() => setPhase('deleting'), HOLD_MS)
    } else if (phase === 'deleting') {
      id = window.setTimeout(() => {
        if (count > 0) {
          setCount(count - 1)
        } else {
          setIndex((index + 1) % words.length)
          setPhase('typing')
        }
      }, DELETE_MS)
    } else {
      id = window.setTimeout(() => {
        if (count < word.length) setCount(count + 1)
        else setPhase('holding')
      }, TYPE_MS)
    }
    return () => window.clearTimeout(id)
  }, [reduceMotion, phase, count, index, word, words.length])

  return (
    <span className="typed-word">
      <span className="visually-hidden">{words.join(', ')}</span>
      {/*
        A zero-width space stands in while the word is fully deleted, so the
        line keeps its text height instead of collapsing to nothing.
      */}
      <span aria-hidden="true">
        {reduceMotion ? words[0] + suffix : word.slice(0, count) || '\u200b'}
      </span>
    </span>
  )
}

export default TypedWord
