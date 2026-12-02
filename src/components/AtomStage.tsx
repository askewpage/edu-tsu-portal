import { bohrShells } from '../physics/electrons'

const SHELL_NAME = ['K', 'L', 'M', 'N', 'O', 'P', 'Q']

export function AtomStage({
  protons,
  neutrons,
  electrons,
}: {
  protons: number
  neutrons: number
  electrons: number
}) {
  const shells = bohrShells(electrons)
  const nucleons = Math.min(protons + neutrons, 48)
  const protonShare = protons + neutrons === 0 ? 0 : protons / (protons + neutrons)

  return (
    <svg viewBox="0 0 640 640" className="h-full w-full" role="img" aria-label="Схема ядра и оболочек Бора">
      <rect width="640" height="640" fill="#071422" />
      <g opacity="0.35" stroke="#1e3a5f" strokeWidth="1">
        {Array.from({ length: 16 }, (_, index) => (
          <line key={`v${index}`} x1={40 * index} y1="0" x2={40 * index} y2="640" />
        ))}
        {Array.from({ length: 16 }, (_, index) => (
          <line key={`h${index}`} x1="0" y1={40 * index} x2="640" y2={40 * index} />
        ))}
      </g>
      {shells.map((shell, index) => {
        const radius = 78 + index * 48
        return (
          <g key={shell.n}>
            <circle cx="320" cy="320" r={radius} fill="none" stroke="#9fb0c3" strokeOpacity="0.55" />
            <text x={320 + radius + 8} y="324" fill="#cbd5e1" fontSize="12" fontFamily="Roboto Mono, monospace">
              {SHELL_NAME[index]} {shell.count}/{shell.capacity}
            </text>
            {Array.from({ length: Math.min(shell.count, 16) }, (_, electron) => {
              const angle = (Math.PI * 2 * electron) / Math.max(1, Math.min(shell.count, 16)) - Math.PI / 2
              return <circle key={electron} cx={320 + radius * Math.cos(angle)} cy={320 + radius * Math.sin(angle)} r="4.5" fill="#7aa2ff" />
            })}
          </g>
        )
      })}
      {Array.from({ length: nucleons }, (_, index) => {
        const golden = Math.PI * (3 - Math.sqrt(5))
        const radius = 4 + Math.sqrt(index) * 5.2
        const angle = index * golden
        const proton = index < Math.round(nucleons * protonShare)
        return (
          <circle
            key={index}
            cx={320 + radius * Math.cos(angle)}
            cy={320 + radius * Math.sin(angle)}
            r="5"
            fill={proton ? '#e25b45' : '#9fb0c3'}
          />
        )
      })}
      <text x="24" y="36" fill="#e2e8f0" fontSize="13" fontFamily="Roboto Mono, monospace">
        Модель Бора: кольца — ёмкости 2n², не траектории
      </text>
      {protons + neutrons > 48 ? (
        <text x="24" y="612" fill="#e2e8f0" fontSize="13" fontFamily="Roboto Mono, monospace">
          Показаны 48 нуклонов из {protons + neutrons}
        </text>
      ) : null}
    </svg>
  )
}
