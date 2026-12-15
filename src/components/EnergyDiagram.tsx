import { levelEnergyEv, wavelengthColor, type Transition } from '../physics/hydrogen'

function spreadLabels(ys: number[], gap: number, min: number, max: number): number[] {
  const order = ys.map((y, index) => ({ y, index })).sort((a, b) => a.y - b.y)
  const placed = order.map((item) => item.y)
  for (let index = 1; index < placed.length; index += 1) {
    if (placed[index] < placed[index - 1] + gap) placed[index] = placed[index - 1] + gap
  }
  if (placed[placed.length - 1] > max) {
    const shift = placed[placed.length - 1] - max
    for (let index = 0; index < placed.length; index += 1) placed[index] -= shift
  }
  if (placed[0] < min) {
    const shift = min - placed[0]
    for (let index = 0; index < placed.length; index += 1) placed[index] += shift
  }
  const result = new Array<number>(ys.length)
  order.forEach((item, index) => {
    result[item.index] = placed[index]
  })
  return result
}

export function EnergyDiagram({
  z,
  nInitial,
  nFinal,
  onPick,
}: {
  z: number
  nInitial: number
  nFinal: number
  onPick: (n: number) => void
}) {
  const maxN = Math.min(12, Math.max(7, nInitial, nFinal))
  const levels = Array.from({ length: maxN }, (_, index) => {
    const n = index + 1
    return { n, energy: levelEnergyEv(n, z) }
  })
  const lowest = levels[0]?.energy ?? -14
  const yOf = (energy: number) => 318 - ((energy - lowest) / (0 - lowest)) * 270
  const marks = [...levels.map((level) => yOf(level.energy)), yOf(0)]
  const labels = spreadLabels(marks, 16, 28, 328)
  const zeroIndex = levels.length
  const direction = nInitial === nFinal ? 'Уровни совпадают, стрелки нет.' : nFinal > nInitial ? 'Янтарная стрелка вверх — поглощение.' : 'Зелёная стрелка вниз — испускание.'

  return (
    <svg viewBox="0 0 520 360" className="h-full w-full bg-viewport" role="img" aria-label={`Энергетические уровни от n = 1 до n = ${maxN}. ${direction}`}>
      <rect width="520" height="360" fill="#071422" />
      <line x1="86" y1={yOf(0)} x2="300" y2={yOf(0)} stroke="#94a3b8" strokeDasharray="3 4" />
      <line x1="300" y1={yOf(0)} x2="318" y2={labels[zeroIndex]} stroke="#64748b" />
      <text x="324" y={labels[zeroIndex] + 4} fill="#cbd5e1" fontSize="12" fontFamily="Roboto Mono, monospace">
        E = 0
      </text>
      {levels.map((level, index) => {
        const y = yOf(level.energy)
        const labelY = labels[index]
        const active = level.n === nInitial || level.n === nFinal
        return (
          <g key={level.n}>
            <line x1="86" y1={y} x2="300" y2={y} stroke={active ? '#7aa2ff' : '#cbd5e1'} strokeWidth={active ? 3 : 1.5} />
            <line x1="300" y1={y} x2="318" y2={labelY} stroke="#64748b" />
            <foreignObject x="320" y={labelY - 9} width="190" height="18">
              <button
                type="button"
                className="h-[18px] w-full cursor-pointer bg-transparent text-left font-mono text-[12px] leading-[18px] text-[#e2e8f0]"
                aria-label={`Уровень n = ${level.n}, энергия ${level.energy.toFixed(2)} электронвольт`}
                onClick={() => onPick(level.n)}
              >
                n={level.n} {level.energy.toFixed(2)} эВ
              </button>
            </foreignObject>
          </g>
        )
      })}
      {nInitial !== nFinal ? (
        <Arrow from={yOf(levelEnergyEv(nInitial, z))} to={yOf(levelEnergyEv(nFinal, z))} up={nFinal > nInitial} />
      ) : null}
    </svg>
  )
}

function Arrow({ from, to, up }: { from: number; to: number; up: boolean }) {
  const tip = up ? to : to
  return (
    <g>
      <line x1="190" y1={from} x2="190" y2={to} stroke={up ? '#d97706' : '#34d399'} strokeWidth="2" />
      <polygon
        points={up ? '190,0 184,10 196,10' : '190,10 184,0 196,0'}
        transform={`translate(0 ${up ? tip : tip - 10})`}
        fill={up ? '#d97706' : '#34d399'}
      />
    </g>
  )
}

export function SpectrumBar({ lines, activeNm, onDark = false }: { lines: Transition[]; activeNm?: number; onDark?: boolean }) {
  const finite = lines.filter((line) => Number.isFinite(line.wavelengthNm) && line.wavelengthNm > 0)
  if (finite.length === 0) {
    return <p className={`px-2 py-3 text-sm ${onDark ? 'text-slate-300' : 'text-muted-foreground'}`}>В выбранном диапазоне уровней нет спектральных линий.</p>
  }
  const lo = Math.min(...finite.map((line) => line.wavelengthNm))
  const hi = Math.max(...finite.map((line) => line.wavelengthNm))
  const pad = Math.max(12, (hi - lo) * 0.18)
  const min = Math.max(1, lo - pad)
  const max = hi + pad
  const xOf = (nm: number) => 20 + ((nm - min) / (max - min)) * 380
  const visibleLo = Math.max(min, 380)
  const visibleHi = Math.min(max, 750)
  const showVisible = visibleHi - visibleLo > 8
  const visible = [...finite].sort((a, b) => a.wavelengthNm - b.wavelengthNm)
  const rows = new Array(visible.length).fill(0)
  const lastX = [-80, -80]
  visible.forEach((line, index) => {
    const x = xOf(line.wavelengthNm)
    const active = activeNm !== undefined && Math.abs(activeNm - line.wavelengthNm) < 0.2
    if (active) {
      rows[index] = Math.abs(x - lastX[1]) > Math.abs(x - lastX[0]) ? 1 : 0
    } else if (x - lastX[0] >= 46) {
      rows[index] = 0
    } else if (x - lastX[1] >= 46) {
      rows[index] = 1
    } else {
      rows[index] = -1
    }
    if (rows[index] >= 0) lastX[rows[index]] = x
  })

  return (
    <svg viewBox="0 0 420 110" className="mx-auto max-h-32 w-full" role="img" aria-label={`Линии серии ${finite[0].series}. Шкала от ${min.toFixed(0)} до ${max.toFixed(0)} нм.`}>
      <rect x="20" y="34" width="380" height="16" fill="#0f172a" />
      {showVisible ? <rect x={xOf(visibleLo)} y="34" width={xOf(visibleHi) - xOf(visibleLo)} height="16" fill="#334155" /> : null}
      {visible.map((line, index) => {
        const x = xOf(line.wavelengthNm)
        const color = wavelengthColor(line.wavelengthNm)
        const active = activeNm !== undefined && Math.abs(activeNm - line.wavelengthNm) < 0.2
        const row = rows[index]
        return (
          <g key={`${line.lower}-${line.upper}`}>
            <line x1={x} y1={active ? 18 : 26} x2={x} y2="54" stroke={color.visible ? color.hex : '#94a3b8'} strokeWidth={active ? 3 : 1.5} />
            {row >= 0 ? (
              <text x={x} y={row === 0 ? 72 : 88} textAnchor="middle" fill={active ? (onDark ? '#f8fafc' : '#0f172a') : onDark ? '#cbd5e1' : '#334155'} fontSize="14" fontFamily="Roboto Mono, monospace">
                {line.upper}→{line.lower}
              </text>
            ) : null}
          </g>
        )
      })}
      <text x="20" y="105" fill={onDark ? '#94a3b8' : '#475569'} fontSize="14" fontFamily="Roboto Mono, monospace">
        {min >= 100 ? min.toFixed(0) : min.toFixed(1)} нм
      </text>
      <text x="210" y="105" textAnchor="middle" fill={onDark ? '#94a3b8' : '#475569'} fontSize="14" fontFamily="Roboto Mono, monospace">
        {showVisible ? 'Видимый свет 380–750 нм' : 'Вне видимого диапазона'}
      </text>
      <text x="400" y="105" textAnchor="end" fill={onDark ? '#94a3b8' : '#475569'} fontSize="14" fontFamily="Roboto Mono, monospace">
        {max >= 100 ? max.toFixed(0) : max.toFixed(1)} нм
      </text>
    </svg>
  )
}
