import { useEffect, useState } from 'react'
import {
  Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'

const count = value => value.toLocaleString('en-US')
const percent = value => value.toFixed(2) + '%'
const sampleThreshold = 30
const isSmallSample = row => row.pathway_count < sampleThreshold

function Evidence({ row }) {
  const difference = row.pathway_pct - row.overall_wanted_without_use_pct
  return (
    <aside className="evidence comparison" role="status" aria-atomic="true">
      <h3>{row.source_language} → <em>{row.target_language}</em></h3>
      <div className="ratio">
        <div><b>{count(row.pathway_count)} of {count(row.eligible_source_users)}</b>
          <small>{row.source_language} users wanted to work with {row.target_language} but did not report using it.</small></div>
        <strong>{percent(row.pathway_pct)}</strong>
      </div>
      {isSmallSample(row) && (
        <p className="sample-note">
          Based on {count(row.pathway_count)} {row.pathway_count === 1 ? 'respondent' : 'respondents'}. Interpret this result cautiously.
        </p>
      )}
      <div className="ratio overall">
        <div><b>{count(row.overall_wanted_without_use_count)} of {count(row.eligible_respondents)}</b>
          <small>eligible respondents overall gave the same combination of answers for {row.target_language}.</small></div>
        <strong>{percent(row.overall_wanted_without_use_pct)}</strong>
      </div>
      <div className="difference">
        <small>The share among {row.source_language} users is</small>
        <b>{difference === 0
          ? 'the same as in the overall survey.'
          : `${Math.abs(difference).toFixed(2)} percentage points ${difference > 0 ? 'higher' : 'lower'} than the overall survey.`}</b>
      </div>
    </aside>
  )
}

function rankTargets(records, sort) {
  // Compare hundredths of a percentage point so equal differences tie exactly.
  const score = row => sort === 'difference'
    ? Math.round(row.pathway_pct * 100) - Math.round(row.overall_wanted_without_use_pct * 100)
    : row.pathway_pct
  return [...records].sort((a, b) =>
    score(b) - score(a) || a.target_language.localeCompare(b.target_language, 'en'))
}

function Comparison({ source, rows: records }) {
  const [limit, setLimit] = useState(10)
  const [sort, setSort] = useState('interest')
  const rows = rankTargets(records, sort).slice(0, limit)
  const hasSmallSamples = rows.some(isSmallSample)
  const [target, setTarget] = useState(rows[0].target_language)
  const current = rows.find(row => row.target_language === target)
  const max = Math.max(...rows.flatMap(row => [row.pathway_pct, row.overall_wanted_without_use_pct]))
  const upper = Math.ceil(max / 5) * 5 || 5
  const selectBar = entry => setTarget(entry.payload.target_language)

  function changeView(nextLimit, nextSort) {
    const visible = rankTargets(records, nextSort).slice(0, nextLimit)
    setLimit(nextLimit)
    setSort(nextSort)
    if (!visible.some(row => row.target_language === target)) {
      setTarget(visible[0].target_language)
    }
  }

  function targetTick({ x, y, payload }) {
    const name = payload.value
    const row = rows.find(item => item.target_language === name)
    const small = row && isSmallSample(row)
    return (
      <g transform={`translate(${x},${y})`} className="target-tick"
         aria-label={small ? `${name}, Small sample: fewer than ${sampleThreshold} respondents` : name}
         role="button" aria-pressed={target === name} tabIndex={0}
         onClick={() => setTarget(name)}
         onKeyDown={event => {
           if (event.key === 'Enter' || event.key === ' ') {
             event.preventDefault()
             setTarget(name)
           }
         }}>
        <rect x={-166} y={-17} width={166} height={34} fill="transparent" />
        <text x={-6} textAnchor="end" dominantBaseline="middle">
          {name}{small && <tspan aria-hidden="true"> †</tspan>}
        </text>
      </g>
    )
  }

  return (
    <>
      <p className="deck">See which languages {source} users want to work with but did not list among languages they have worked with.</p>
      <div className="controls pathway-controls">
        <label>Show targets
          <select value={limit} onChange={event => changeView(Number(event.target.value), sort)}>
            {[5, 10, 15].map(size => <option key={size} value={size}>Top {size}</option>)}
          </select>
        </label>
        <label>Sort by
          <select value={sort} onChange={event => changeView(limit, event.target.value)}>
            <option value="interest">Highest interest</option>
            <option value="difference">Difference vs. overall (pp)</option>
          </select>
        </label>
      </div>
      <div className="pathway-key">
        <span>{source} users (n = {count(current.eligible_source_users)})</span>
        <span>All eligible respondents (n = {count(current.eligible_respondents)})</span>
      </div>
      <div className="spread">
      <div>
      <div className="pathway-plot">
        <ResponsiveContainer width="100%" minWidth={520} height={rows.length * 37 + 68}>
          <BarChart data={rows} layout="vertical" margin={{ top: 6, right: 64, bottom: 6 }}
                    barSize={11} barGap={2}>
            <CartesianGrid horizontal={false} stroke="#e4e1dc" />
            <XAxis type="number" domain={[0, upper]} tickFormatter={v => v + '%'}
                   height={50} label={{ value: 'Wanted without reported use (%)', position: 'insideBottom' }}
                   tickLine={false} fontSize={12} stroke="#565450" />
            <YAxis type="category" dataKey="target_language" interval={0}
                   width={rows.some(row => row.target_language.length > 12) ? 178 : hasSmallSamples ? 124 : 110}
                   tickLine={false} tick={targetTick} />
            <Tooltip isAnimationActive={false} cursor={{ fill: '#21212108' }}
                     content={({ active, payload }) => {
                       const row = payload?.[0]?.payload
                       if (!active || !row) return null
                       return <div className="language-tooltip">
                         <strong>{row.target_language}</strong>
                         <span>{source} users: {percent(row.pathway_pct)}</span>
                         <span>Overall: {percent(row.overall_wanted_without_use_pct)}</span>
                       </div>
                     }} />
            {['pathway_pct', 'overall_wanted_without_use_pct'].map((key, index) => (
              <Bar key={key} dataKey={key} fill={index ? '#aaa9a6' : '#C54D1B'}
                   onClick={selectBar} cursor="pointer" isAnimationActive={false}>
                <LabelList dataKey={key} position="right" formatter={percent}
                           fill={index ? '#565450' : '#212121'} fontWeight={index ? 400 : 700}
                           fontSize={12} pointerEvents="none" />
              </Bar>
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
      {hasSmallSamples && (
        <p className="hint"><span aria-hidden="true">†</span> Based on fewer than {sampleThreshold} respondents. Interpret these comparisons cautiously.</p>
      )}
      <p className="hint">Select a target name or either bar to inspect the counts.</p>
      </div>
      <Evidence row={current} />
      </div>
    </>
  )
}

export default function Pathways({ source }) {
  const [rows, setRows] = useState(null)
  const [sourceUsers, setSourceUsers] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!source) return
    const controller = new AbortController()
    async function load() {
      try {
        const response = await fetch('/api/pathways?' + new URLSearchParams({ source }),
          { signal: controller.signal })
        if (!response.ok) {
          const body = await response.json().catch(() => null)
          throw new Error(body?.detail || 'Server returned HTTP ' + response.status)
        }
        const data = await response.json()
        if (!Array.isArray(data)) throw new Error('Unexpected pathway response.')
        setSourceUsers(data[0]?.eligible_source_users ?? null)
        setRows(data.filter(row => row.pathway_count > 0))
      } catch (err) {
        if (!controller.signal.aborted) setError(err.message)
      }
    }
    load()
    return () => controller.abort()
  }, [source])

  return (
    <section id="pathways" aria-labelledby="pathways-title">
      <div className="kicker">02 / Learning Pathways</div>
      <h2 id="pathways-title">{source ? `What other languages interest people who use ${source}?` : 'What other languages interest developers?'}</h2>
      {rows?.length === 0 && sourceUsers !== null && (
        <p>{source} users ({count(sourceUsers)})</p>
      )}
      {!source ? <p className="deck">Choose a language in the <a href="#landscape">Language Landscape</a> to compare its users’ interests with the survey overall.</p>
        : error ? <p role="alert">Could not load pathways. {error}</p>
        : !rows ? <p role="status">Loading pathways for {source}…</p>
        : !rows.length ? <p role="status">No targets with reported interest without use for {source}.</p>
        : <Comparison source={source} rows={rows} />}
    </section>
  )
}
