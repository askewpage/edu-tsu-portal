import { levelEnergyEv, wavelengthColor, type Transition } from '../physics/hydrogen'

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
  const levels = Array.from({ length: 7 }, (_, index) => {
    const n = index + 1
    return { n, energy: levelEnergyEv(n, z) }
  })
  const lowest = levels[0]?.energy ?? -14
  const yOf = (energy: number) => 300 - ((energy - lowest) / (0 - lowest)) * 250

  return (
    <svg viewBox="0 0 420 340" className="h-full w-full" role="img" aria-label="Энергетические уровни водородоподобного иона">
      <rect width="420" height="340" fill="#071422" />
      <line x1="70" y1={yOf(0)} x2="360" y2={yOf(0)} stroke="#94a3b8" strokeDasharray="3 4" />
      <text x="366" y={yOf(0) + 4} fill="#cbd5e1" fontSize="11" fontFamily="Roboto Mono, monospace">
        0
      </text>
      {levels.map((level) => {
        const y = yOf(level.energy)
        const active = level.n === nInitial || level.n === nFinal
        return (
          <g key={level.n}>
            <line x1="78" y1={y} x2="300" y2={y} stroke={active ? '#7aa2ff' : '#cbd5e1'} strokeWidth={active ? 3 : 1.5} />
            <text x="24" y={y + 4} fill="#e2e8f0" fontSize="13" fontFamily="Roboto Mono, monospace">
              n={level.n}
            </text>
            <text x="308" y={y + 4} fill="#94a3b8" fontSize="11" fontFamily="Roboto Mono, monospace">
              {level.energy.toFixed(2)} эВ
            </text>
            <rect x="78" y={y - 10} width="222" height="20" fill="transparent" />
          </g>
        )
      })}
      {nInitial !== nFinal ? (
        <Arrow from={yOf(levelEnergyEv(nInitial, z))} to={yOf(levelEnergyEv(nFinal, z))} up={nFinal > nInitial} />
      ) : null}
      {levels.map((level) => (
        <foreignObject key={`hit-${level.n}`} x="70" y={yOf(level.energy) - 12} width="240" height="24">
          <button
            type="button"
            className="h-6 w-full cursor-pointer bg-transparent text-left text-[11px] text-transparent"
            aria-label={`Уровень n = ${level.n}, энергия ${level.energy.toFixed(2)} электронвольт`}
            onClick={() => onPick(level.n)}
          >
            n={level.n}
          </button>
        </foreignObject>
      ))}
    </svg>
  )
}

function Arrow({ from, to, up }: { from: number; to: number; up: boolean }) {
  return (
    <g>
      <line x1="188" y1={from} x2="188" y2={to} stroke={up ? '#d97706' : '#34d399'} strokeWidth="2" />
      <polygon
        points={up ? '188,0 182,10 194,10' : '188,10 182,0 194,0'}
        transform={`translate(0 ${up ? to : to - 10})`}
        fill={up ? '#d97706' : '#34d399'}
      />
    </g>
  )
}

export function SpectrumBar({ lines, activeNm }: { lines: Transition[]; activeNm?: number }) {
  const min = 70
  const max = 900
  const xOf = (nm: number) => 28 + ((nm - min) / (max - min)) * 520
  let previousLabel = -100
  return (
    <svg viewBox="0 0 580 92" className="w-full" role="img" aria-label="Шкала длин волн с линиями серии">
      <rect x="28" y="28" width="520" height="18" fill="#0f172a" />
      <rect x={xOf(380)} y="28" width={xOf(750) - xOf(380)} height="18" fill="#1e293b" />
      {lines.map((line) => {
        if (line.wavelengthNm < min || line.wavelengthNm > max) return null
        const x = xOf(line.wavelengthNm)
        const color = wavelengthColor(line.wavelengthNm)
        const active = activeNm !== undefined && Math.abs(activeNm - line.wavelengthNm) < 0.2
        const showLabel = active || x - previousLabel > 36
        if (showLabel) previousLabel = x
        return (
          <g key={`${line.lower}-${line.upper}`}>
            <line
              x1={x}
              y1={active ? 16 : 22}
              x2={x}
              y2="52"
              stroke={color.visible ? color.hex : '#94a3b8'}
              strokeWidth={active ? 3 : 1.5}
            />
            {showLabel ? (
              <text x={x} y="70" textAnchor="middle" fill="#334155" fontSize="10" fontFamily="Roboto Mono, monospace">
                {line.upper}→{line.lower}
              </text>
            ) : null}
          </g>
        )
      })}
      <text x="28" y="88" fill="#475569" fontSize="10" fontFamily="Roboto Mono, monospace">
        70 нм
      </text>
      <text x="250" y="88" fill="#475569" fontSize="10" fontFamily="Roboto Mono, monospace">
        видимый участок 380–750
      </text>
      <text x="520" y="88" fill="#475569" fontSize="10" fontFamily="Roboto Mono, monospace">
        900 нм
      </text>
    </svg>
  )
}
