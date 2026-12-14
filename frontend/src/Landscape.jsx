import {
  CartesianGrid, ReferenceDot, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis,
} from 'recharts'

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

export default function Landscape({ languages, selected, setSelected }) {
  const current = languages.find(row => row.language === selected)
  const maximum = Math.max(...languages.flatMap(row => [row.used_pct, row.wanted_pct]))
  const upper = Math.min(100, Math.ceil((maximum + 2) / 10) * 10)
  const ticks = Array.from({ length: upper / 10 + 1 }, (_, i) => i * 10)
  const axis = { type: 'number', domain: [0, upper], ticks, tickFormatter: percent,
    tickLine: false, stroke: '#565450', fontSize: 12 }

  return (
    <section aria-labelledby="landscape-title">
      <div className="kicker">01 / Language Landscape</div>
      <h2 id="landscape-title">Rust attracts strong interest beyond its current use.</h2>
      <p className="deck">34.20% want to work with Rust, compared with 15.75% who reported using it. Respondents could select Rust in both answers.</p>
      <div className="spread">
      <div className="scatter-plot">
      <ResponsiveContainer width="100%" height={346}>
        <ScatterChart margin={{ top: 24, right: 22, bottom: 18, left: 4 }}>
          <CartesianGrid stroke="#e4e1dc" />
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
      <aside className="evidence" role="status" aria-atomic="true">
        {current ? (
          <>
            <h3>Selected: <em>{current.language}</em></h3>
            <div className="metric"><b>{current.used_pct.toFixed(2)}%</b>
              <span>reported usage<small>({count(current.used_count)} respondents)</small></span></div>
            <div className="metric"><b>{current.wanted_pct.toFixed(2)}%</b>
              <span>reported interest<small>({count(current.wanted_count)} respondents)</small></span></div>
            <p className="caption">Respondents can report both using {current.language} and wanting to work with it.</p>
          </>
        ) : <><h3>Language details</h3><p>Choose a language above or select a point to see its counts and percentages.</p></>}
      </aside>
      </div>
    </section>
  )
}
