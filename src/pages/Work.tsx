import stadiumImg from '../assets/image 12.png'
import constructConnectImg from '../assets/image 9.png'
import uafImg from '../assets/image 16.png'
import aiCaringImg from '../assets/image 15.png'
import ViewfinderMenu from '../components/ViewfinderMenu'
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
  Home's Work card, which opens as Home scrolls away to reveal this
  section. Titles are real; summaries and tags are slots waiting for copy. Each project will open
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
      'A shorter entry works here. Keep the strongest work at the front of the reel.',
    tags: ['Role', 'Year', 'Tools'],
  },
]

/*
  Stills along the bottom of the frame. They reuse the project images for
  now; swap in process shots, sketches or details as they exist.
*/
const SNAPSHOTS = PROJECTS.map(({ id, image, title }) => ({
  id,
  src: image,
  alt: title,
}))

interface WorkProps {
  onNavigate: (tab: Tab) => void
  /* Leaves the side menu out, from the gear's checkbox. */
  menuHidden?: boolean
}

function Work({ onNavigate, menuHidden = false }: WorkProps) {
  return (
    <main className="work">

      {/*
        The overlay is Home's, drawn at Home's version 02 insets: brackets
        top left and right, tall corners at the foot, the menu on the left
        midline. Content sits in the space the overlay leaves.
      */}
      <div className="work__hud">
        <div className="work__bracket work__bracket--tl">
          <h1 className="work__title">Work &amp; Projects</h1>
        </div>
        <span className="work__bracket work__bracket--tr" aria-hidden="true" />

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
          A horizontal strip that snaps card by card. The next card is left
          cut off by the frame on purpose — it's the cue that the reel scrolls.
          Focusable so keyboard users can scroll it with the arrow keys.
        */}
        <ol className="work__reel" aria-label="Featured projects" tabIndex={0}>
          {PROJECTS.map((project) => (
            <li key={project.id} className="work__card">
              <img className="work__card-image" src={project.image} alt="" />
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

        <section className="work__snapshots" aria-labelledby="work-snapshots">
          <ul className="work__snapshot-list">
            {SNAPSHOTS.map((shot) => (
              <li key={shot.id} className="work__snapshot">
                <img src={shot.src} alt={shot.alt} />
              </li>
            ))}
          </ul>
          <h2 id="work-snapshots" className="work__snapshots-title">
            Snapshots
          </h2>
        </section>
      </div>
    </main>
  )
}

export default Work
