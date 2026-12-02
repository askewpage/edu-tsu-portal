import { bohrShells } from '../physics/electrons'
import { packNucleons } from '../physics/nucleus'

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
  const nucleons = packNucleons(protons, neutrons, 68)
  const cx = 378
  const cy = 318

  return (
    <svg viewBox="0 0 640 640" className="h-full w-full bg-viewport" role="img" aria-label="Схема ядра и оболочек Бора. Нарисован каждый нуклон и каждый электрон.">
      <rect width="640" height="640" fill="#071422" />
      <text x="16" y="28" fill="#e2e8f0" fontSize="13" fontFamily="Roboto Mono, monospace">
        Модель Бора: кольца — ёмкости 2n², не траектории
      </text>
      {shells.map((shell, index) => (
        <text key={`label-${shell.n}`} x="16" y={52 + index * 18} fill="#cbd5e1" fontSize="12" fontFamily="Roboto Mono, monospace">
          {SHELL_NAME[index]} {shell.count}/{shell.capacity}
        </text>
      ))}
      {shells.map((shell, index) => {
        const radius = shells.length === 1 ? 108 : 108 + (index * 150) / (shells.length - 1)
        const electronRadius = Math.max(1.6, Math.min(4, (2 * Math.PI * radius) / Math.max(shell.count, 1) / 2.8))
        return (
          <g key={shell.n}>
            <circle cx={cx} cy={cy} r={radius} fill="none" stroke="#9fb0c3" strokeOpacity="0.55" />
            {Array.from({ length: shell.count }, (_, electron) => {
              const angle = (Math.PI * 2 * electron) / shell.count - Math.PI / 2
              return (
                <circle
                  key={electron}
                  cx={cx + radius * Math.cos(angle)}
                  cy={cy + radius * Math.sin(angle)}
                  r={electronRadius}
                  fill="#7aa2ff"
                />
              )
            })}
          </g>
        )
      })}
      {nucleons.map((nucleon, index) => (
        <circle
          key={index}
          cx={cx + nucleon.x}
          cy={cy + nucleon.y}
          r={nucleon.radius}
          fill={nucleon.proton ? '#e25b45' : '#9fb0c3'}
        />
      ))}
      <text x="16" y="604" fill="#e2e8f0" fontSize="12" fontFamily="Roboto Mono, monospace">
        Красный — протон, серый — нейтрон, синий — электрон. Счёт: {protons} p + {neutrons} n + {electrons} e.
      </text>
      <text x="16" y="624" fill="#94a3b8" fontSize="12" fontFamily="Roboto Mono, monospace">
        Укладка капли схематическая, число частиц точное.
      </text>
    </svg>
  )
}
