import { SUBSHELLS, type Subshell } from './electrons'

const NOBLE = [2, 10, 18, 36, 54, 86, 118]

export type SpinBox = { up: boolean; down: boolean }

/** Основное состояние одной подоболочки: сначала параллельные спины, потом спаривание. */
export function hundBoxes(electrons: number, capacity: number): SpinBox[] {
  const orbitals = Math.max(1, Math.floor(capacity / 2))
  const count = Math.max(0, Math.min(Math.floor(electrons), orbitals * 2))
  const boxes: SpinBox[] = Array.from({ length: orbitals }, () => ({ up: false, down: false }))
  const singles = Math.min(count, orbitals)
  for (let index = 0; index < singles; index += 1) boxes[index].up = true
  for (let index = 0; index < count - singles; index += 1) boxes[index].down = true
  return boxes
}

export function electronsInSpinBoxes(boxes: SpinBox[]): number {
  return boxes.reduce((sum, box) => sum + (box.up ? 1 : 0) + (box.down ? 1 : 0), 0)
}

/** Хвост после последнего благородного газа. У самого благородного газа хвост — внешняя оболочка. */
export function splitCore(fills: Subshell[]): { core: Subshell[]; valence: Subshell[] } {
  let running = 0
  let cut = 0
  fills.forEach((item, index) => {
    running += item.electrons
    if (NOBLE.includes(running)) cut = index + 1
  })
  if (cut === 0 || cut === fills.length) {
    const outer = fills.reduce((max, item) => Math.max(max, item.n), 0)
    return {
      core: fills.filter((item) => item.n < outer),
      valence: fills.filter((item) => item.n === outer),
    }
  }
  return { core: fills.slice(0, cut), valence: fills.slice(cut) }
}

/** Подоболочки от 1s до последней занятой, включая пустые ячейки этой подоболочки. */
export function visibleSubshells(fills: Subshell[]) {
  const occupied = new Set(fills.filter((item) => item.electrons > 0).map((item) => item.id))
  let last = 0
  SUBSHELLS.forEach((subshell, index) => {
    if (occupied.has(subshell.id)) last = index
  })
  const lastN = SUBSHELLS[last]?.n ?? 1
  return SUBSHELLS.filter((subshell, index) => index <= last || subshell.n === lastN)
}

export type LevelOrder = 'n' | 'energy'

/** Сверху вниз: либо по убыванию n, либо против порядка заполнения. */
export function diagramSubshells(fills: Subshell[], order: LevelOrder) {
  const visible = visibleSubshells(fills)
  if (order === 'energy') return [...visible].reverse()
  return [...visible].sort((a, b) => b.n - a.n || a.l - b.l)
}
