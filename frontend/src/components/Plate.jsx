/** Bumper-plate colours are the app's colour coding. */
export const PLATE = {
  workouts: 'var(--red)',
  diet: 'var(--green)',
  supplements: 'var(--yellow)',
  profile: 'var(--blue)',
}

export function PlateDot({ color, size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true" className="plate-dot">
      <circle cx="10" cy="10" r="9" fill={color} />
      <circle cx="10" cy="10" r="5.5" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="1.2" />
      <circle cx="10" cy="10" r="2.2" fill="var(--hub)" />
    </svg>
  )
}

/**
 * A loaded barbell. Each plate is one thing the athlete has built.
 * Plates slide on from the sleeve ends once, when the page opens.
 */
export function Barbell({ plates }) {
  const spec = {
    workouts: { h: 128, w: 24 },
    diet: { h: 108, w: 20 },
    supplements: { h: 88, w: 15 },
  }
  const order = ['workouts', 'diet', 'supplements']
  const stack = order.flatMap((k) => Array.from({ length: Math.min(plates[k] || 0, 4) }, () => k))

  const W = 820, H = 150, mid = H / 2, collar = 300
  let offset = 0
  const placed = stack.map((k, i) => {
    const p = { k, i, x: offset, ...spec[k] }
    offset += spec[k].w + 3
    return p
  })

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="barbell" role="img"
      aria-label={`Bar loaded with ${plates.workouts} workout plans, ${plates.diet} diet plans and ${plates.supplements} supplements`}>
      <defs>
        <linearGradient id="bar-shine" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#e9eef1" />
          <stop offset=".5" stopColor="#9aa6ad" />
          <stop offset="1" stopColor="#6f7b83" />
        </linearGradient>
      </defs>
      <rect x="6" y={mid - 5} width={W - 12} height="10" rx="4" fill="url(#bar-shine)" />
      <rect x={collar - 12} y={mid - 12} width="10" height="24" rx="2" fill="#c9d1d6" />
      <rect x={W - collar + 2} y={mid - 12} width="10" height="24" rx="2" fill="#c9d1d6" />
      {stack.length === 0 && (
        <text x={W / 2} y={mid - 26} textAnchor="middle" className="barbell-empty">Empty bar. Add a plan to load it.</text>
      )}
      {placed.map((p) => (
        <g key={p.i} className="plate-pair" style={{ '--i': p.i }}>
          <g className="plate-l">
            <rect x={collar - 14 - p.x - p.w} y={mid - p.h / 2} width={p.w} height={p.h} rx="5" fill={PLATE[p.k]} />
            <rect x={collar - 14 - p.x - p.w + 3} y={mid - p.h / 2 + 8} width="2" height={p.h - 16} rx="1" fill="rgba(255,255,255,.22)" />
          </g>
          <g className="plate-r">
            <rect x={W - collar + 14 + p.x} y={mid - p.h / 2} width={p.w} height={p.h} rx="5" fill={PLATE[p.k]} />
            <rect x={W - collar + 14 + p.x + 3} y={mid - p.h / 2 + 8} width="2" height={p.h - 16} rx="1" fill="rgba(255,255,255,.22)" />
          </g>
        </g>
      ))}
    </svg>
  )
}

/** Membership drawn as a plate: the coloured arc is the time already used. */
export function MembershipRing({ progress, left }) {
  const r = 52, c = 2 * Math.PI * r
  const used = progress ?? 0
  const tone = left !== null && left <= 7 ? 'var(--red)' : 'var(--blue)'
  return (
    <svg viewBox="0 0 140 140" className="ring" aria-hidden="true">
      <circle cx="70" cy="70" r="66" fill="var(--plate-face)" />
      <circle cx="70" cy="70" r={r} fill="none" stroke="var(--line)" strokeWidth="12" />
      <circle cx="70" cy="70" r={r} fill="none" stroke={tone} strokeWidth="12" strokeLinecap="round"
        strokeDasharray={`${c * used} ${c}`} transform="rotate(-90 70 70)" />
      <circle cx="70" cy="70" r="14" fill="var(--hub)" />
      <circle cx="70" cy="70" r="7" fill="var(--paper)" />
    </svg>
  )
}

/** BMI on a 15..35 scale with the four WHO bands. */
export function BmiScale({ bmi }) {
  const pct = Math.min(100, Math.max(0, ((bmi - 15) / 20) * 100))
  return (
    <div className="bmi-scale" role="img" aria-label={`BMI ${bmi.toFixed(1)}`}>
      <div className="bmi-track">
        <span style={{ flexGrow: 3.5, background: 'var(--blue)' }} />
        <span style={{ flexGrow: 6.5, background: 'var(--green)' }} />
        <span style={{ flexGrow: 5, background: 'var(--yellow)' }} />
        <span style={{ flexGrow: 5, background: 'var(--red)' }} />
      </div>
      <i className="bmi-marker" style={{ left: `${pct}%` }} />
      <div className="bmi-ticks"><span>15</span><span>18.5</span><span>25</span><span>30</span><span>35</span></div>
    </div>
  )
}
