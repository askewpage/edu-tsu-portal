import { elementOf } from '../data/elements'

export type Subshell = {
  id: string
  n: number
  l: number
  electrons: number
}

const L_OF: Record<string, number> = { s: 0, p: 1, d: 2, f: 3 }
const LETTER = ['s', 'p', 'd', 'f'] as const

export const SUBSHELLS: { id: string; n: number; l: number; capacity: number }[] = [
  ['1s', 1, 0, 2],
  ['2s', 2, 0, 2],
  ['2p', 2, 1, 6],
  ['3s', 3, 0, 2],
  ['3p', 3, 1, 6],
  ['4s', 4, 0, 2],
  ['3d', 3, 2, 10],
  ['4p', 4, 1, 6],
  ['5s', 5, 0, 2],
  ['4d', 4, 2, 10],
  ['5p', 5, 1, 6],
  ['6s', 6, 0, 2],
  ['4f', 4, 3, 14],
  ['5d', 5, 2, 10],
  ['6p', 6, 1, 6],
  ['7s', 7, 0, 2],
  ['5f', 5, 3, 14],
  ['6d', 6, 2, 10],
  ['7p', 7, 1, 6],
].map(([id, n, l, capacity]) => ({
  id: id as string,
  n: n as number,
  l: l as number,
  capacity: capacity as number,
}))

const CAPACITY = new Map(SUBSHELLS.map((item) => [item.id, item.capacity]))
const NOBLE_Z = [2, 10, 18, 36, 54, 86, 118]

const SUP = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹']

export function superscriptNumber(value: number): string {
  return String(value)
    .split('')
    .map((digit) => SUP[Number(digit)] ?? digit)
    .join('')
}

/** Разбирает конфигурацию и со склеенной записью вроде 1s22s22p4. */
export function parseConfig(config: string): Subshell[] {
  const text = config.trim().replace(/\s+/g, '')
  if (!text) return []
  const found: Subshell[] = []
  let index = 0
  while (index < text.length) {
    const nChar = text[index]
    const letter = text[index + 1]?.toLowerCase()
    if (!/^\d$/.test(nChar) || letter === undefined || L_OF[letter] === undefined) {
      throw new Error(`Не разобрана орбиталь: ${config}`)
    }
    index += 2
    let digits = ''
    while (index < text.length && /\d/.test(text[index])) {
      const next = text[index + 1]
      if (digits.length > 0 && next !== undefined && /[spdf]/i.test(next)) break
      digits += text[index]
      index += 1
    }
    if (!digits) throw new Error(`Не разобрана орбиталь: ${config}`)
    const n = Number(nChar)
    found.push({ id: `${n}${letter}`, n, l: L_OF[letter], electrons: Number(digits) })
  }
  return found
}

export function formatConfig(fills: Subshell[], unicode = true): string {
  return fills
    .filter((item) => item.electrons > 0)
    .map((item) => `${item.id}${unicode ? superscriptNumber(item.electrons) : item.electrons}`)
    .join(' ')
}

function order(fills: Subshell[]): Subshell[] {
  const rank = new Map(SUBSHELLS.map((item, index) => [item.id, index]))
  return fills
    .filter((item) => item.electrons > 0)
    .sort((a, b) => (rank.get(a.id) ?? 99) - (rank.get(b.id) ?? 99))
}

export function neutralConfig(z: number): Subshell[] {
  const element = elementOf(z)
  if (!element) return []
  return parseConfig(element.config)
}

export type Configuration = {
  fills: Subshell[]
  overflow: number
}

function addElectrons(fills: Subshell[], count: number): Configuration {
  const map = new Map(fills.map((item) => [item.id, { ...item }]))
  let left = count
  for (const subshell of SUBSHELLS) {
    if (left <= 0) break
    const current = map.get(subshell.id)?.electrons ?? 0
    const room = subshell.capacity - current
    if (room <= 0) continue
    const put = Math.min(room, left)
    map.set(subshell.id, { id: subshell.id, n: subshell.n, l: subshell.l, electrons: current + put })
    left -= put
  }
  return { fills: order([...map.values()]), overflow: left }
}

function removeElectrons(fills: Subshell[], count: number): Configuration {
  const map = new Map(fills.map((item) => [item.id, { ...item }]))
  let left = count
  while (left > 0) {
    const occupied = [...map.values()].filter((item) => item.electrons > 0)
    if (occupied.length === 0) break
    occupied.sort((a, b) => b.n - a.n || b.l - a.l)
    const target = occupied[0]
    target.electrons -= 1
    left -= 1
    if (target.electrons === 0) map.delete(target.id)
  }
  return { fills: order([...map.values()]), overflow: left }
}

/** Конфигурация атома или иона. Для катионов электроны снимаются с наибольшего n, затем l. */
export function configuration(z: number, electrons: number): Configuration {
  const safeElectrons = Math.max(0, Math.floor(electrons))
  if (z <= 0) return addElectrons([], safeElectrons)
  const neutral = neutralConfig(z)
  const neutralCount = neutral.reduce((sum, item) => sum + item.electrons, 0)
  if (safeElectrons === neutralCount) return { fills: neutral, overflow: 0 }
  if (safeElectrons < neutralCount) return removeElectrons(neutral, neutralCount - safeElectrons)
  return addElectrons(neutral, safeElectrons - neutralCount)
}

export function electronCount(fills: Subshell[]): number {
  return fills.reduce((sum, item) => sum + item.electrons, 0)
}

export function shorthand(fills: Subshell[]): string | null {
  let running = 0
  let coreIndex = -1
  let coreZ = 0
  fills.forEach((item, index) => {
    running += item.electrons
    if (NOBLE_Z.includes(running) && index < fills.length - 1) {
      coreIndex = index
      coreZ = running
    }
  })
  if (coreIndex < 0) return null
  const symbol = elementOf(coreZ)?.symbol
  if (!symbol) return null
  return `[${symbol}] ${formatConfig(fills.slice(coreIndex + 1))}`
}

export type PrincipalShell = { n: number; count: number; capacity: number }

export function principalShells(fills: Subshell[]): PrincipalShell[] {
  const counts = new Map<number, number>()
  for (const fill of fills) counts.set(fill.n, (counts.get(fill.n) ?? 0) + fill.electrons)
  return [...counts.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([n, count]) => ({ n, count, capacity: 2 * n * n }))
}

/** Последовательное заполнение оболочек 2n². Это схема Бора, не реальная конфигурация. */
export function bohrShells(electrons: number): PrincipalShell[] {
  const shells: PrincipalShell[] = []
  let left = Math.max(0, Math.floor(electrons))
  for (let n = 1; n <= 7; n += 1) {
    const capacity = 2 * n * n
    const count = Math.min(capacity, left)
    if (count === 0 && shells.length > 0) break
    shells.push({ n, count, capacity })
    left -= count
    if (left <= 0) break
  }
  if (shells.length === 0) shells.push({ n: 1, count: 0, capacity: 2 })
  return shells
}

export function subshellCapacity(id: string): number {
  return CAPACITY.get(id) ?? 0
}

export function orbitalLetter(l: number): string {
  return LETTER[l] ?? '?'
}

const GROUP_DEFS: { key: string; n: number; orbitals: string[]; sp: boolean }[] = [
  { key: '1s', n: 1, orbitals: ['1s'], sp: true },
  { key: '2sp', n: 2, orbitals: ['2s', '2p'], sp: true },
  { key: '3sp', n: 3, orbitals: ['3s', '3p'], sp: true },
  { key: '3d', n: 3, orbitals: ['3d'], sp: false },
  { key: '4sp', n: 4, orbitals: ['4s', '4p'], sp: true },
  { key: '4d', n: 4, orbitals: ['4d'], sp: false },
  { key: '4f', n: 4, orbitals: ['4f'], sp: false },
  { key: '5sp', n: 5, orbitals: ['5s', '5p'], sp: true },
  { key: '5d', n: 5, orbitals: ['5d'], sp: false },
  { key: '5f', n: 5, orbitals: ['5f'], sp: false },
  { key: '6sp', n: 6, orbitals: ['6s', '6p'], sp: true },
  { key: '6d', n: 6, orbitals: ['6d'], sp: false },
  { key: '7sp', n: 7, orbitals: ['7s', '7p'], sp: true },
]

export type Shielding = {
  sigma: number
  zEff: number
  steps: string[]
}

/** Правила Слейтера. Полуэмпирическая оценка, не точный квантово-механический расчёт. */
export function slaterShielding(z: number, fills: Subshell[], orbitalId: string): Shielding | null {
  const groupIndex = GROUP_DEFS.findIndex((group) => group.orbitals.includes(orbitalId))
  if (groupIndex < 0) return null
  const group = GROUP_DEFS[groupIndex]
  const electronsIn = (orbitals: string[]) =>
    orbitals.reduce((sum, id) => sum + (fills.find((item) => item.id === id)?.electrons ?? 0), 0)
  const same = electronsIn(group.orbitals)
  if (same < 1) return null
  const steps: string[] = []
  let sigma = 0
  const others = same - 1
  const sameCoef = group.key === '1s' ? 0.3 : 0.35
  sigma += others * sameCoef
  steps.push(`Та же группа, остальные электроны: ${others} × ${sameCoef} = ${(others * sameCoef).toFixed(2)}`)
  for (let index = 0; index < groupIndex; index += 1) {
    const inner = GROUP_DEFS[index]
    const count = electronsIn(inner.orbitals)
    if (count === 0) continue
    const coef = !group.sp ? 1 : inner.n === group.n - 1 ? 0.85 : 1
    sigma += count * coef
    steps.push(`${inner.key}: ${count} × ${coef} = ${(count * coef).toFixed(2)}`)
  }
  const zEff = z - sigma
  steps.push(`σ = ${sigma.toFixed(2)}, Z_eff = Z − σ = ${z} − ${sigma.toFixed(2)} = ${zEff.toFixed(2)}`)
  return { sigma, zEff, steps }
}

export function normalizeConfigText(value: string): string {
  const supers = '⁰¹²³⁴⁵⁶⁷⁸⁹'
  const replaced = value
    .trim()
    .toLowerCase()
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (char) => String(supers.indexOf(char)))
    .replace(/\[([a-z]{1,2})\]/g, (_, symbol: string) => {
      const element = [...Array(118).keys()]
        .map((index) => elementOf(index + 1))
        .find((item) => item?.symbol.toLowerCase() === symbol)
      return element ? `${element.config} ` : ''
    })
  return replaced.replace(/[^0-9spdf\s]/g, ' ').replace(/\s+/g, ' ').trim()
}

export function sameConfiguration(left: string, right: string): boolean {
  try {
    const toMap = (value: string) => {
      const map = new Map<string, number>()
      for (const item of parseConfig(normalizeConfigText(value))) {
        map.set(item.id, (map.get(item.id) ?? 0) + item.electrons)
      }
      return map
    }
    const a = toMap(left)
    const b = toMap(right)
    if (a.size !== b.size) return false
    for (const [id, electrons] of a) {
      if (b.get(id) !== electrons) return false
    }
    return true
  } catch {
    return false
  }
}
