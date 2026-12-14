import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import Landscape from './Landscape.jsx'
import Pathways from './Pathways.jsx'
import './style.css'

const sections = [
  ['overview', 'Overview'],
  ['landscape', 'Language Landscape'],
  ['pathways', 'Learning Pathways'],
]

function Masthead({ ready }) {
  const header = useRef(null)
  const [active, setActive] = useState('overview')

  useLayoutEffect(() => {
    const root = document.documentElement
    const bar = header.current
    const offset = () => bar.offsetHeight + 16

    function track() {
      const threshold = offset() + 2
      const atEnd = window.scrollY + window.innerHeight >= root.scrollHeight - 2
      let current = 'overview'
      for (const [id] of sections.slice(1)) {
        const section = document.getElementById(id)
        if (!section) continue
        const top = section.getBoundingClientRect().top
        if (top <= threshold) current = id
        // Short sections can share the last possible scroll position.
        if (atEnd && location.hash === '#' + id && top >= threshold - 4) {
          setActive(id)
          return
        }
      }
      if (atEnd && window.scrollY > 1 && document.getElementById('pathways')) current = 'pathways'
      setActive(current)
    }

    const observer = new ResizeObserver(() => {
      root.style.setProperty('--anchor-offset', offset() + 'px')
      track()
    })
    observer.observe(bar)
    observer.observe(document.querySelector('main'))
    window.addEventListener('scroll', track, { passive: true })
    window.addEventListener('resize', track)
    window.addEventListener('hashchange', track)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', track)
      window.removeEventListener('resize', track)
      window.removeEventListener('hashchange', track)
    }
  }, [])

  useEffect(() => {
    if (ready && location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()
  }, [ready])

  return (
    <header ref={header}>
      <div className="masthead"><strong>Engineering Learning Planner</strong><span>2025 Developer Survey</span></div>
      <nav aria-label="Page sections">
        {sections.map(([id, label]) => (
          <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined}>{label}</a>
        ))}
      </nav>
    </header>
  )
}

function App() {
  const [source, setSource] = useState('')
  const [languages, setLanguages] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadLanguages() {
      try {
        const response = await fetch('/api/languages')
        if (!response.ok) {
          const body = await response.json().catch(() => null)
          throw new Error(body?.detail || 'Check that FastAPI is running on port 8000.')
        }
        const rows = await response.json()
        if (!Array.isArray(rows) || !rows.length || !Number.isInteger(rows[0]?.eligible_respondents)) {
          throw new Error('The API returned no usable language data.')
        }
        setLanguages(rows)
      } catch (err) {
        setError(err.message)
      }
    }
    loadLanguages()
  }, [])

  return (
    <main id="overview">
      <Masthead ready={Boolean(languages)} />
      <h1>Explore What Developers Use <br />and Want to <mark>Learn</mark></h1>
      <p className="subtitle">Discover programming-language usage and interests to explore potential learning topics for engineering teams.</p>
      {error ? (
        <p role="alert">Could not load language metrics. {error}</p>
      ) : !languages ? (
        <p role="status">Loading language metrics…</p>
      ) : (
        <>
          <div className="summary">
            <span><b>{languages[0].eligible_respondents.toLocaleString('en-US')}</b> eligible respondents</span>
            <span><b>{languages.length}</b> programming-language categories</span>
            <span><b>2025</b> Stack Overflow Developer Survey</span>
          </div>
          <label id="landscape" className="controls">
            <strong>Explore the data:</strong> Existing language
            <select value={source} onChange={event => setSource(event.target.value)}>
              <option value="">Choose a language</option>
              {languages.map(row => row.language).sort((a, b) => a.localeCompare(b))
                .map(name => <option key={name}>{name}</option>)}
            </select>
          </label>
          <Landscape languages={languages} selected={source} setSelected={setSource} />
          <a className="continue" href="#pathways">
            <span aria-hidden="true">↓</span> Continue to learning pathways{source && ' for ' + source}
          </a>
          <Pathways key={source} source={source} />
        </>
      )}
      <footer id="methodology">
        <h2>About this data</h2>
        <p>These charts summarize responses to the 2025 Stack Overflow Developer Survey.</p>
        <details>
          <summary>Who answered, how to read the charts and what the data can tell us</summary>
          <p><strong>Who’s included?</strong> The {languages?.[0].eligible_respondents.toLocaleString('en-US') ?? '27,079'} eligible respondents answered both language questions.</p>
          <p><strong>Use and interest.</strong> Use means respondents listed a language they had worked with. Interest means they wanted to work with it. A respondent could list the same language in both answers.</p>
          <p><strong>Learning pathways.</strong> For each target language, we count people who wanted to work with it but did not list it among the languages they had worked with. They may still have used it before.</p>
          <p><strong>Comparing groups.</strong> We divide that count in each group by the number of people in that group. The selected group includes everyone who reported using the language you chose. The overall group includes all eligible respondents, including the selected group. The difference in percentage points is the selected group’s percentage minus the overall percentage.</p>
          <p><strong>Limits.</strong> Percentages for small groups may be unstable. These responses describe reported interests. They cannot confirm learning plans, predict adoption or salaries, measure employer demand, or establish cause and effect.</p>
        </details>
      </footer>
    </main>
  )
}

createRoot(document.getElementById('root')).render(<App />)
