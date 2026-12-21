function factorial(value: number): number {
  let result = 1
  for (let i = 2; i <= value; i += 1) result *= i
  return result
}

function binomial(n: number, k: number): number {
  if (k < 0 || k > n) return 0
  let result = 1
  for (let i = 1; i <= k; i += 1) result = (result * (n - k + i)) / i
  return result
}

/** Присоединённый полином Лагерра L_n^{(k)}(x). */
export function associatedLaguerre(n: number, k: number, x: number): number {
  let sum = 0
  for (let i = 0; i <= n; i += 1) {
    const sign = i % 2 === 0 ? 1 : -1
    sum += (sign * binomial(n + k, n - i) * x ** i) / factorial(i)
  }
  return sum
}

/** Радиальная функция R_nl(r) атома водорода. r в боровских радиусах, Z — заряд ядра. */
export function radialWave(n: number, l: number, r: number, z = 1): number {
  if (r < 0 || n < 1 || l < 0 || l >= n) return 0
  const rho = (2 * z * r) / n
  const norm = Math.sqrt(((2 * z) / n) ** 3 * (factorial(n - l - 1) / (2 * n * factorial(n + l))))
  return norm * Math.exp(-rho / 2) * rho ** l * associatedLaguerre(n - l - 1, 2 * l + 1, rho)
}

export type OrbitalSpec = {
  id: string
  label: string
  n: number
  l: number
  note: string
}

export const ORBITAL_CATALOG: OrbitalSpec[] = [
  { id: '1s', label: '1s', n: 1, l: 0, note: 'Сферически симметрична, радиальных узлов нет.' },
  { id: '2s', label: '2s', n: 2, l: 0, note: 'Сфера с одним радиальным узлом.' },
  { id: '2pz', label: '2pz', n: 2, l: 1, note: 'Две доли вдоль оси z. Узел — плоскость xy.' },
  { id: '2px', label: '2px', n: 2, l: 1, note: 'Две доли вдоль оси x.' },
  { id: '2py', label: '2py', n: 2, l: 1, note: 'Две доли вдоль оси y.' },
  { id: '3s', label: '3s', n: 3, l: 0, note: 'Два радиальных узла.' },
  { id: '3pz', label: '3pz', n: 3, l: 1, note: 'Угловая форма p и один радиальный узел.' },
  { id: '3dz2', label: '3d_z²', n: 3, l: 2, note: 'Две доли вдоль z и кольцо в плоскости xy.' },
  { id: '3dx2y2', label: '3d_x²−y²', n: 3, l: 2, note: 'Четыре доли в плоскости xy, вдоль осей.' },
  { id: '3dxy', label: '3d_xy', n: 3, l: 2, note: 'Четыре доли между осями x и y.' },
  { id: '4fz3', label: '4f_z³', n: 4, l: 3, note: 'Одна из семи действительных f-орбиталей.' },
  { id: '4fxyz', label: '4f_xyz', n: 4, l: 3, note: 'Восемь долей по октантам.' },
]

function angular(id: string, x: number, y: number, z: number): number {
  const r2 = x * x + y * y + z * z
  if (r2 === 0) return id.endsWith('s') || id === '1s' || id === '2s' || id === '3s' ? 1 : 0
  const r = Math.sqrt(r2)
  switch (id) {
    case '1s':
    case '2s':
    case '3s':
      return 1
    case '2pz':
    case '3pz':
      return z / r
    case '2px':
      return x / r
    case '2py':
      return y / r
    case '3dz2':
      return (3 * z * z - r2) / r2
    case '3dx2y2':
      return (x * x - y * y) / r2
    case '3dxy':
      return (x * y) / r2
    case '3dxz':
      return (x * z) / r2
    case '3dyz':
      return (y * z) / r2
    case '4fz3':
      return (z * (2 * z * z - 3 * x * x - 3 * y * y)) / (r * r2)
    case '4fxyz':
      return (x * y * z) / (r * r2)
    default:
      return 0
  }
}

export function waveValue(id: string, n: number, l: number, x: number, y: number, z: number, nuclearZ = 1): number {
  const r = Math.sqrt(x * x + y * y + z * z)
  return radialWave(n, l, r, nuclearZ) * angular(id, x, y, z)
}

export type CloudPoint = { x: number; y: number; z: number; sign: 1 | -1 }

/** Sample positions from radial probability and angular probability independently. */
export function sampleOrbital(id: string, count = 7000, nuclearZ = 1): CloudPoint[] {
  const spec = ORBITAL_CATALOG.find((item) => item.id === id)
  return spec ? sampleSubshell(spec.n, spec.l, spec.id, count, nuclearZ) : []
}

export function sampleSubshell(n: number, l: number, shape: string, count: number, nuclearZ = 1): CloudPoint[] {
  const bins = 2048
  const step = n * n * 6 / nuclearZ / bins
  const cumulative = new Float64Array(bins + 1)
  for (let i = 1; i <= bins; i++) {
    const r = (i - 0.5) * step
    const radial = radialWave(n, l, r, nuclearZ)
    cumulative[i] = cumulative[i - 1] + (r * radial) ** 2
  }
  const total = cumulative[bins]
  // The unnormalized angular factors are bounded by one, except dz² and fz³.
  const bound = shape === '3dz2' || shape === '4fz3' ? 4 : 1
  return Array.from({ length: count }, () => {
    const target = Math.random() * total
    let lo = 0
    let hi = bins
    while (hi - lo > 1) {
      const mid = (lo + hi) >>> 1
      if (cumulative[mid] < target) lo = mid
      else hi = mid
    }
    const radius = (lo + Math.random()) * step
    let x: number, y: number, z: number, factor: number
    do {
      z = Math.random() * 2 - 1
      const phi = Math.random() * Math.PI * 2
      const ring = Math.sqrt(1 - z * z)
      x = ring * Math.cos(phi)
      y = ring * Math.sin(phi)
      factor = shape === 'spherical' ? 1 : angular(shape, x, y, z)
    } while (Math.random() * bound > factor * factor)
    return { x: radius * x, y: radius * y, z: radius * z, sign: factor >= 0 ? 1 : -1 }
  })
}

/** Нормированная радиальная плотность r²R². Максимум кривой равен 1. */
export function radialProfile(n: number, l: number, nuclearZ = 1, steps = 180): { r: number; density: number }[] {
  const rMax = (n * n * 8) / Math.max(nuclearZ, 1)
  const raw: { r: number; density: number }[] = []
  let peak = 0
  for (let index = 0; index <= steps; index += 1) {
    const r = (index / steps) * rMax
    const radial = radialWave(n, l, r, nuclearZ)
    const density = r * r * radial * radial
    if (density > peak) peak = density
    raw.push({ r, density })
  }
  return raw.map((sample) => ({ r: sample.r, density: peak > 0 ? sample.density / peak : 0 }))
}

/** Наиболее вероятный радиус по радиальной плотности r²R², в единицах a₀. */
export function mostProbableRadius(n: number, l: number, nuclearZ = 1): number {
  let bestR = 0
  let best = -1
  const steps = 2400
  const rMax = (n * n * 8) / nuclearZ
  for (let i = 1; i <= steps; i += 1) {
    const r = (i / steps) * rMax
    const radial = radialWave(n, l, r, nuclearZ)
    const density = r * r * radial * radial
    if (density > best) {
      best = density
      bestR = r
    }
  }
  return bestR
}

export function quantumRules(n: number, l: number, ml: number, ms: number): string[] {
  const errors: string[] = []
  if (!Number.isInteger(n) || n < 1) errors.push('n — целое число, n ≥ 1.')
  if (!Number.isInteger(l) || l < 0 || l > n - 1) errors.push('l — целое, 0 ≤ l ≤ n − 1.')
  if (!Number.isInteger(ml) || ml < -l || ml > l) errors.push('mₗ — целое, −l ≤ mₗ ≤ l.')
  if (ms !== 0.5 && ms !== -0.5) errors.push('mₛ принимает только значения +1/2 и −1/2.')
  return errors
}

export type BoxState = 0 | 1 | 2 | 3

export function electronsInBoxes(boxes: BoxState[]): number {
  return boxes.reduce<number>((sum, box) => sum + (box === 0 ? 0 : box === 3 ? 2 : 1), 0)
}

/** Проверка принципа Паули и правила Хунда для одной подоболочки. */
export function gradeBoxes(boxes: BoxState[], expectedElectrons: number): { ok: boolean; messages: string[] } {
  const messages: string[] = []
  const count = electronsInBoxes(boxes)
  if (count !== expectedElectrons) {
    messages.push(`На подоболочке ${count} электронов, а нужно ${expectedElectrons}.`)
  }
  const singles = boxes.filter((box) => box === 1 || box === 2)
  const pairs = boxes.filter((box) => box === 3).length
  const empty = boxes.filter((box) => box === 0).length
  if (pairs > 0 && empty > 0) {
    messages.push('Правило Хунда: спаривание начинается только после того, как в каждой орбитали есть по одному электрону.')
  }
  const spin = new Set(singles)
  if (spin.size > 1) {
    messages.push('Правило Хунда: неспаренные электроны одной подоболочки имеют параллельные спины.')
  }
  return { ok: messages.length === 0, messages }
}

export function uncertaintyMin(deltaXMeters: number): { deltaP: number; deltaV: number } | null {
  if (!(deltaXMeters > 0)) return null
  const hbar = 1.054_571_817e-34
  const deltaP = hbar / (2 * deltaXMeters)
  return { deltaP, deltaV: deltaP / 9.109_383_7015e-31 }
}
