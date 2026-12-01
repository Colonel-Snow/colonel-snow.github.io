import stadiumImg from '../assets/image 12.png'
import constructConnectImg from '../assets/image 9.png'
import uafImg from '../assets/image 16.png'
import aiCaringImg from '../assets/image 15.png'
import { useEffect, useState, type CSSProperties } from 'react'
import { m } from 'motion/react'
import ViewfinderMenu from '../components/ViewfinderMenu'
import NavTools from '../components/NavTools'
import { SPRING } from '../components/motionConfig'
import {
  ARRIVAL_MS,
  CARD_STAGGER,
  workTileLayoutId,
} from '../workTransition'
import { type Tab } from '../types'
import './Work.css'

interface Project {
  id: string
  title: string
  image: string
  summary: string
  tags: string[]
}

/*
  The reel, in the same order and with the same images as the deck on
  Home's Work card: opening this view, each thumbnail grows into the card
  at its position, so the two lists must stay in step. Titles are real; summaries and tags are slots waiting for copy. Each project will open
  a case study, but nothing links yet — the cards are layout only.
*/
const PROJECTS: Project[] = [
  {
    id: 'mercedes-benz-stadium',
    title: 'Mercedes-Benz Stadium',
    image: stadiumImg,
    summary:
      'Two or three sentences: the problem, what you designed, and what changed because of it.',
    tags: ['Role', 'Year', 'Tools'],
  },
  {
    id: 'constructconnect',
    title: 'ConstructConnect',
    image: constructConnectImg,
    summary:
      'Say who it was for and what constraint made it hard. The case study can carry the rest.',
    tags: ['Role', 'Year', 'Tools'],
  },
  {
    id: 'uaf',
    title: 'UAF',
    image: uafImg,
    summary:
      'Lead with the outcome if you have a number for it, then one line on the approach.',
    tags: ['Role', 'Year', 'Tools'],
  },
  {
    id: 'ai-caring',
    title: 'AI CARING',
    image: aiCaringImg,
    summary:
      'A shorter entry works here. Keep the strongest work first.',
    tags: ['Role', 'Year', 'Tools'],
  },
]

interface WorkProps {
  onNavigate: (tab: Tab) => void
  /* Leaves the side menu out, from the gear's checkbox. */
  menuHidden?: boolean
}

function Work({ onNavigate, menuHidden = false }: WorkProps) {
  // True while the thumbnails are still flying in from Home's deck.
  const [arriving, setArriving] = useState(true)
  useEffect(() => {
    const timer = window.setTimeout(() => setArriving(false), ARRIVAL_MS)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <main
      className="work"
      data-arriving={arriving}
      data-menu-hidden={menuHidden}
    >

      {/*
        The overlay is Home's, drawn at Home's version 02 insets: brackets
        top left and right, tall corners at the foot, the menu on the left
        midline. Content sits in the space the overlay leaves.
      */}
      <div className="work__hud">
        <div className="work__bracket work__bracket--tl">
          <h1 className="work__title">Work &amp; Projects</h1>
        </div>
        <div className="work__bracket work__bracket--tr">
          <NavTools
            className="work__tools"
            active="work"
            onNavigate={onNavigate}
          />
        </div>

        <ViewfinderMenu
          className="work__menu"
          active="work"
          onNavigate={onNavigate}
          phoneLayout="row"
          hidden={menuHidden}
        />

        <span className="work__corner work__corner--bl" aria-hidden="true" />
        <span className="work__corner work__corner--br" aria-hidden="true" />
      </div>

      <div className="work__content">
        {/*
          All four projects on one screen, two by two, the same arrangement
          as the deck on Home's Work card that they grow out of.
        */}
        <ol className="work__reel" aria-label="Featured projects">
          {PROJECTS.map((project, index) => (
            <li
              key={project.id}
              className="work__card"
              style={{ '--i': index } as CSSProperties}
            >
              {/*
                Grows out of the Work card on Home and shrinks back into it.
                Solid the whole way (no crossfade with what it grows from,
                which is invisible for every card but the first), and each
                sets off a beat after the one before.
              */}
              <m.img
                layoutId={workTileLayoutId(index)}
                layoutCrossfade={false}
                transition={{ ...SPRING, delay: index * CARD_STAGGER }}
                className="work__card-image"
                src={project.image}
                alt=""
              />
              <div className="work__card-body">
                <div className="work__card-head">
                  <h2 className="work__card-title">{project.title}</h2>
                  <ul className="work__tags">
                    {project.tags.map((tag) => (
                      <li key={tag} className="work__tag">
                        {tag}
                      </li>
                    ))}
                  </ul>
                </div>
                <p className="work__card-summary">{project.summary}</p>
              </div>
            </li>
          ))}
        </ol>

      </div>
    </main>
  )
}

export default Work
