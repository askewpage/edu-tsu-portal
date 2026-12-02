import { ELECTRON_MASS_MEV, NEUTRON_MASS_MEV, PROTON_MASS_MEV } from './constants'

/** Массовые числа наиболее распространённых изотопов. Не полная карта нуклидов. */
export const ABUNDANT_MASS: Record<number, number> = {
  1: 1, 2: 4, 3: 7, 4: 9, 5: 11, 6: 12, 7: 14, 8: 16, 9: 19, 10: 20,
  11: 23, 12: 24, 13: 27, 14: 28, 15: 31, 16: 32, 17: 35, 18: 40,
  19: 39, 20: 40, 21: 45, 22: 48, 23: 51, 24: 52, 25: 55, 26: 56, 27: 59, 28: 58, 29: 63, 30: 64,
  31: 69, 32: 74, 33: 75, 34: 80, 35: 79, 36: 84,
  37: 85, 38: 88, 39: 89, 40: 90, 41: 93, 42: 98,
  44: 102, 45: 103, 46: 106, 47: 107, 48: 114, 49: 115, 50: 120, 51: 121, 52: 130, 53: 127, 54: 132,
  55: 133, 56: 138, 57: 139, 58: 140, 59: 141, 60: 142,
  62: 152, 63: 153, 64: 158, 65: 159, 66: 164, 67: 165, 68: 166, 69: 169, 70: 174, 71: 175,
  72: 180, 73: 181, 74: 184, 75: 187, 76: 192, 77: 193, 78: 195, 79: 197, 80: 202,
  81: 205, 82: 208, 83: 209, 92: 238,
}

export type ChargeKind = 'neutral' | 'cation' | 'anion'

export function massNumber(protons: number, neutrons: number): number {
  return protons + neutrons
}

export function ionicCharge(protons: number, electrons: number): number {
  return protons - electrons
}

export function chargeKind(charge: number): ChargeKind {
  if (charge > 0) return 'cation'
  if (charge < 0) return 'anion'
  return 'neutral'
}

export function chargeLabel(charge: number): string {
  if (charge === 0) return 'нейтральный атом'
  const magnitude = Math.abs(charge)
  const sign = charge > 0 ? 'катион' : 'анион'
  const suffix = magnitude === 1 ? '' : String(magnitude)
  return `${sign} ${suffix}${charge > 0 ? '+' : '−'}`.replace('  ', ' ')
}

const SUPERSCRIPTS: Record<string, string> = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
  '+': '⁺', '-': '⁻',
}

export function superscript(value: string): string {
  return value.split('').map((char) => SUPERSCRIPTS[char] ?? char).join('')
}

export function nuclideNotation(symbol: string, protons: number, neutrons: number, electrons: number): string {
  const mass = massNumber(protons, neutrons)
  const charge = ionicCharge(protons, electrons)
  const magnitude = Math.abs(charge)
  const chargeText = charge === 0 ? '' : superscript(`${magnitude === 1 ? '' : magnitude}${charge > 0 ? '+' : '-'}`)
  return `${superscript(String(mass))}${symbol}${chargeText}`
}

export function restEnergyMev(protons: number, neutrons: number, electrons: number): number {
  return protons * PROTON_MASS_MEV + neutrons * NEUTRON_MASS_MEV + electrons * ELECTRON_MASS_MEV
}

/**
 * Оценка энергии связи по полуэмпирической формуле Вайцзеккера.
 * Коэффициенты (МэВ): aV=15.8, aS=18.3, aC=0.714, aA=23.2, aP=12.
 * Это подгонка, не измеренная энергия конкретного нуклида.
 */
export function weizsaecker(protons: number, neutrons: number): { bindingMev: number; perNucleon: number } | null {
  const z = protons
  const a = protons + neutrons
  if (z < 1 || a < 2) return null
  const aV = 15.8
  const aS = 18.3
  const aC = 0.714
  const aA = 23.2
  const aP = 12
  const evenZ = z % 2 === 0
  const evenN = neutrons % 2 === 0
  const pairing = evenZ && evenN ? aP / Math.sqrt(a) : !evenZ && !evenN ? -aP / Math.sqrt(a) : 0
  const binding =
    aV * a -
    aS * Math.pow(a, 2 / 3) -
    (aC * z * (z - 1)) / Math.cbrt(a) -
    (aA * (a - 2 * z) ** 2) / a +
    pairing
  return { bindingMev: binding, perNucleon: binding / a }
}

export type PackedNucleon = { x: number; y: number; radius: number; proton: boolean }

/**
 * Схематическая укладка жидкой капли: каждый нуклон — отдельный круг.
 * Координаты не являются кристаллом ядра, но число протонов и нейтронов точное.
 */
export function packNucleons(protons: number, neutrons: number, maxRadius: number): PackedNucleon[] {
  const protonCount = Math.max(0, Math.floor(protons))
  const neutronCount = Math.max(0, Math.floor(neutrons))
  const count = protonCount + neutronCount
  if (count === 0 || maxRadius <= 0) return []
  const kinds: boolean[] = []
  let balance = 0
  for (let index = 0; index < count; index += 1) {
    balance += protonCount
    if (balance >= count) {
      kinds.push(true)
      balance -= count
    } else {
      kinds.push(false)
    }
  }
  const dot = Math.min(maxRadius * 0.16, Math.max(maxRadius * 0.04, (maxRadius * 1.15) / Math.sqrt(count)))
  const reach = Math.max(0, maxRadius - dot)
  const scale = count === 1 ? 0 : reach / Math.sqrt(count - 1)
  const golden = Math.PI * (3 - Math.sqrt(5))
  return kinds.map((proton, index) => {
    const radius = scale * Math.sqrt(index)
    const angle = index * golden
    return { x: radius * Math.cos(angle), y: radius * Math.sin(angle), radius: dot, proton }
  })
}

/**
 * Массовое число для схемы ядра.
 * Если известен наиболее распространённый изотоп, округление атомного веса не используется:
 * у меди 63,546 дало бы A = 64, хотя преобладает ⁶³Cu.
 */
export function schematicMassNumber(
  z: number,
  mass: number,
  _massKind: 'weight' | 'number',
): { massNumber: number; source: 'abundant' | 'listed' } {
  const abundant = ABUNDANT_MASS[z]
  if (abundant !== undefined) return { massNumber: abundant, source: 'abundant' }
  return { massNumber: Math.max(z, Math.round(mass)), source: 'listed' }
}

export function isotopeNote(protons: number, neutrons: number): string {
  const mass = massNumber(protons, neutrons)
  const abundant = ABUNDANT_MASS[protons]
  if (protons < 1) return 'Без протонов это не атом химического элемента.'
  if (abundant === undefined) {
    return 'Для этого Z в справочнике ресурса не задан наиболее распространённый изотоп. Сверяйте нуклид с картой NNDC.'
  }
  if (mass === abundant) return `Массовое число совпадает с наиболее распространённым изотопом: A = ${abundant}.`
  return `Наиболее распространённый изотоп этого элемента имеет A = ${abundant}. Собранный нуклид — другой изотоп.`
}
