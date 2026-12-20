import { useState } from 'react'
import {
  CartesianGrid, ReferenceArea, ReferenceDot, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis,
} from 'recharts'

// The first 20 survey points fit in this square. The next point exceeds 6% on both axes.
const detailLimit = 5

// Offset labels into open space without moving the underlying data points.
const labels = new Map([
  ['JavaScript', [-14, 30]],
  ['Python', [-14, -25]],
  ['Rust', [16, -22]],
  ['Go', [18, 10]],
])
const count = value => value.toLocaleString('en-US')
const percent = value => value + '%'

function LanguageTooltip({ active, payload }) {
  const row = payload?.[0]?.payload
  if (!active || !row) return null
  return (
    <div className="language-tooltip">
      <strong>{row.language}</strong>
      <Evidence row={row} />
    </div>
  )
}

function Evidence({ row }) {
  return (
    <>
      <span>Reported usage: {count(row.used_count)} ({row.used_pct.toFixed(2)}%)</span>
      <span>Reported interest: {count(row.wanted_count)} ({row.wanted_pct.toFixed(2)}%)</span>
    </>
  )
}

function Point({ cx, cy, payload, selected, onSelect }) {
  const name = payload.language
  const chosen = selected === name
  const [dx, dy] = labels.get(name) ?? [0, 0]
  return (
    <g className="language-point" role="button" tabIndex={0}
       aria-label={name} aria-pressed={chosen}
       onClick={() => onSelect(name)}
       onKeyDown={event => {
         if (event.key === 'Enter' || event.key === ' ') {
           event.preventDefault()
           onSelect(name)
         }
       }}>
      {dx !== 0 && (
        <g pointerEvents="none">
          <line x1={cx} y1={cy} x2={cx + dx} y2={cy + dy} stroke="#898681" />
          <text x={cx + dx + Math.sign(dx) * 4} y={cy + dy}
                dominantBaseline="middle" textAnchor={dx < 0 ? 'end' : 'start'}>{name}</text>
        </g>
      )}
      <circle cx={cx} cy={cy} r={chosen ? 7 : 4} />
    </g>
  )
}

function LanguagePlot({ languages, selected, setSelected, detail = false, regionCount }) {
  const current = languages.find(row => row.language === selected)
  const maximum = Math.max(...languages.flatMap(row => [row.used_pct, row.wanted_pct]))
  const upper = detail ? detailLimit : Math.min(100, Math.ceil((maximum + 2) / 10) * 10)
  const step = detail ? 1 : 10
  const ticks = Array.from({ length: upper / step + 1 }, (_, i) => i * step)
  const axis = { type: 'number', domain: [0, upper], ticks, tickFormatter: percent,
    tickLine: false, stroke: '#565450', fontSize: 12 }

  return (
    <div className={detail ? 'detail-plot' : 'scatter-plot'}>
      <ResponsiveContainer width="100%" height={detail ? 420 : 346}>
        <ScatterChart margin={{ top: 24, right: 22, bottom: 18, left: 4 }}>
          <CartesianGrid stroke="#e4e1dc" />
          {!detail && (
            <ReferenceArea x1={0} x2={detailLimit} y1={0} y2={detailLimit}
                           fill="#C54D1B" fillOpacity={0.15} stroke="#C54D1B"
                           strokeOpacity={1} strokeWidth={1.75} strokeDasharray="5 3" pointerEvents="none"
                           label={({ viewBox: { x, y, width, height } }) => (
                             <text x={x + width + 36} y={y + height - 4} fill="#983c11"
                                   fontSize={12} fontWeight={600} pointerEvents="none">
                               {regionCount} languages · See detail below
                             </text>
                           )} />
          )}
          <XAxis {...axis} dataKey="used_pct" height={48}
                 label={{ value: 'Reported usage (%)', position: 'insideBottom' }} />
          <YAxis {...axis} dataKey="wanted_pct" width={64}
                 label={{ value: 'Reported interest (%)', angle: -90, position: 'insideLeft', textAnchor: 'middle' }} />
          <Tooltip content={<LanguageTooltip />} cursor={false} isAnimationActive={false} />
          <Scatter data={languages} isAnimationActive={false}
                   shape={<Point selected={selected} onSelect={setSelected} />} />
          {current && (
            <ReferenceDot x={current.used_pct} y={current.wanted_pct} r={7}
                          fill="#C54D1B" stroke="#212121" strokeWidth={1.5}
                          pointerEvents="none" ifOverflow="visible" />
          )}
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  )
}

export default function Landscape({ languages, selected, setSelected }) {
  const [expanded, setExpanded] = useState(false)
  const current = languages.find(row => row.language === selected)
  const nearby = languages.filter(row => row.used_pct <= detailLimit && row.wanted_pct <= detailLimit)
  const outside = current && !nearby.includes(current)
  const selection = { selected, setSelected }

  return (
    <section aria-labelledby="landscape-title">
      <div className="kicker">01 / Language Landscape</div>
      <h2 id="landscape-title">Rust attracts strong interest beyond its current use.</h2>
      <p className="deck">34.20% want to work with Rust, compared with 15.75% who reported using it. Respondents could select Rust in both answers.</p>
      <section className="landscape-insight" aria-labelledby="upskilling-question">
        <p className="insight-label">FOR ENGINEERING MANAGERS</p>
        <h3 id="upskilling-question">Which languages show interest beyond current use?</h3>
        <p>We looked beyond the five most-used languages to see whether any reached at least 10% interest without reported use.</p>
        <dl className="insight-results">
          <div><dt>Rust</dt><dd><strong>21.56%</strong> Above 10%</dd></div>
          <div><dt>Go</dt><dd><strong>16.50%</strong> Above 10%</dd></div>
          <div><dt>TypeScript</dt><dd><strong>7.59%</strong> Below 10%</dd></div>
        </dl>
        <p><strong>Finding: The original 10% hypothesis was supported.</strong></p>
        <p>Rust and Go passed the threshold. TypeScript ranked next among languages outside the five most-used but remained below it.</p>
        <small>Based on 27,079 eligible survey respondents. These percentages measure interest without reported use, not confirmed training needs.</small>
      </section>
      <div className="spread">
      <LanguagePlot languages={languages} regionCount={nearby.length} {...selection} />
      <aside className="evidence" role="status" aria-atomic="true">
        {current ? (
          <>
            <h3>Selected: <em>{current.language}</em></h3>
            <div className="metric"><b>{current.used_pct.toFixed(2)}%</b>
              <span>reported usage<small>({count(current.used_count)} respondents)</small></span></div>
            <div className="metric"><b>{current.wanted_pct.toFixed(2)}%</b>
              <span>reported interest<small>({count(current.wanted_count)} respondents)</small></span></div>
            <div className="metric without-use">
              <b>{current.wanted_without_use_pct.toFixed(2)}%</b>
              <span>Wanted without reported use
                <small>({count(current.wanted_without_use_count)} of {count(current.eligible_respondents)} eligible respondents)</small>
              </span>
            </div>
            <p className="caption">Respondents can report both using {current.language} and wanting to work with it.</p>
          </>
        ) : <><h3>Language details</h3><p>Choose a language above or select a point to see its counts and percentages.</p></>}
      </aside>
      </div>
      <details className="landscape-detail" onToggle={event => setExpanded(event.currentTarget.open)}>
        <summary>
          <span>
            <strong>Explore crowded languages</strong>
            <span className="detail-subtitle">Zoomed view · 0–{detailLimit}% usage and interest · {nearby.length} languages</span>
          </span>
          <span className="detail-action">{expanded ? 'Collapse' : 'Expand'}</span>
        </summary>
        {outside ? (
          <p role="status" className="detail-notice">
            <strong>{current.language}</strong> is outside the 0–{detailLimit}% zoom region for usage and interest.
            It remains selected. Choose a point below to switch languages.
          </p>
        ) : (
          <p>The dashed box above is enlarged here. Select a point to update both charts and Learning Pathways.</p>
        )}
        {expanded && <LanguagePlot languages={nearby} {...selection} detail />}
        {!outside && (
          <p role="status" className="detail-selection">
            {current ? <><strong>{current.language}</strong> <Evidence row={current} /></> : 'No language selected.'}
          </p>
        )}
      </details>
    </section>
  )
}
