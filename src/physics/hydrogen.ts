import {
  ATOMIC_MASS_UNIT,
  ELECTRON_MASS,
  HC_EV_NM,
  RYDBERG_HYDROGEN,
  RYDBERG_INFINITY,
  SPEED_OF_LIGHT,
} from './constants'
import { ABUNDANT_MASS } from './nucleus'

export type TransitionKind = 'emission' | 'absorption' | 'none'

export type Transition = {
  nInitial: number
  nFinal: number
  lower: number
  upper: number
  kind: TransitionKind
  series: string
  wavelengthM: number
  wavelengthNm: number
  frequencyHz: number
  wavenumberPerM: number
  energyEv: number
  rydberg: number
  approximation: string
}

function seriesName(lower: number): string {
  if (lower === 1) return 'Лаймана'
  if (lower === 2) return 'Бальмера'
  if (lower === 3) return 'Пашена'
  if (lower === 4) return 'Брэккета'
  if (lower === 5) return 'Пфунда'
  return `с нижним уровнем n = ${lower}`
}

/** Постоянная Ридберга с приведённой массой для ядра массой massKg. */
export function rydbergForMass(massKg: number): number {
  return RYDBERG_INFINITY / (1 + ELECTRON_MASS / massKg)
}

export function hydrogenicTransition(nInitial: number, nFinal: number, z = 1, massNumberA?: number): Transition | null {
  if (!Number.isInteger(nInitial) || !Number.isInteger(nFinal) || nInitial < 1 || nFinal < 1 || z < 1) return null
  if (nInitial === nFinal) {
    return {
      nInitial,
      nFinal,
      lower: nInitial,
      upper: nFinal,
      kind: 'none',
      series: '—',
      wavelengthM: Infinity,
      wavelengthNm: Infinity,
      frequencyHz: 0,
      wavenumberPerM: 0,
      energyEv: 0,
      rydberg: RYDBERG_HYDROGEN,
      approximation: 'Уровни совпадают, фотон не испускается и не поглощается.',
    }
  }
  const lower = Math.min(nInitial, nFinal)
  const upper = Math.max(nInitial, nFinal)
  const abundant = ABUNDANT_MASS[z]
  const massA = massNumberA ?? abundant ?? Math.round(2 * z)
  const nuclearMass = massA * ATOMIC_MASS_UNIT
  const rydberg = z === 1 && massA === 1 ? RYDBERG_HYDROGEN : rydbergForMass(nuclearMass)
  const wavenumber = rydberg * z * z * (1 / lower ** 2 - 1 / upper ** 2)
  const wavelengthM = 1 / wavenumber
  const energy = (wavenumber * HC_EV_NM) / 1e9
  return {
    nInitial,
    nFinal,
    lower,
    upper,
    kind: nFinal < nInitial ? 'emission' : 'absorption',
    series: seriesName(lower),
    wavelengthM,
    wavelengthNm: wavelengthM * 1e9,
    frequencyHz: SPEED_OF_LIGHT * wavenumber,
    wavenumberPerM: wavenumber,
    energyEv: energy,
    rydberg,
    approximation:
      z === 1 && massA === 1
        ? 'Водород: постоянная Ридберга с приведённой массой протона и электрона. Длина волны вакуумная.'
        : `Водородоподобный ион, Z = ${z}. Учтена приведённая масса для A ≈ ${massA}. Это не многоэлектронный атом.`,
  }
}

export function levelEnergyEv(n: number, z = 1, massNumberA?: number): number {
  if (!Number.isInteger(n) || n < 1 || z < 1) return 0
  const abundant = ABUNDANT_MASS[z]
  const massA = massNumberA ?? abundant ?? Math.round(2 * z)
  const nuclearMass = massA * ATOMIC_MASS_UNIT
  const rydberg = z === 1 && massA === 1 ? RYDBERG_HYDROGEN : rydbergForMass(nuclearMass)
  return -((rydberg * z * z * HC_EV_NM) / (n ** 2 * 1e9))
}

export function bandOf(wavelengthNm: number): string {
  if (!Number.isFinite(wavelengthNm)) return 'нет фотона'
  if (wavelengthNm < 10) return 'рентген'
  if (wavelengthNm < 380) return 'ультрафиолет'
  if (wavelengthNm <= 750) return 'видимый свет'
  if (wavelengthNm <= 1e6) return 'инфракрасное излучение'
  return 'микроволны или длиннее'
}

/** Условный цвет восприятия. Не колориметрический расчёт. */
export function wavelengthColor(wavelengthNm: number): { hex: string; visible: boolean } {
  if (wavelengthNm < 380 || wavelengthNm > 750 || !Number.isFinite(wavelengthNm)) {
    return { hex: '#94A3B8', visible: false }
  }
  let r = 0
  let g = 0
  let b = 0
  const wave = wavelengthNm
  if (wave < 440) {
    r = -(wave - 440) / (440 - 380)
    b = 1
  } else if (wave < 490) {
    g = (wave - 440) / (490 - 440)
    b = 1
  } else if (wave < 510) {
    g = 1
    b = -(wave - 510) / (510 - 490)
  } else if (wave < 580) {
    r = (wave - 510) / (580 - 510)
    g = 1
  } else if (wave < 645) {
    r = 1
    g = -(wave - 645) / (645 - 580)
  } else {
    r = 1
  }
  const factor = wave < 420 ? 0.3 + (0.7 * (wave - 380)) / 40 : wave > 700 ? 0.3 + (0.7 * (750 - wave)) / 50 : 1
  const channel = (value: number) => Math.round(255 * Math.pow(Math.min(1, value * factor), 0.8))
  const hex = `#${channel(r).toString(16).padStart(2, '0')}${channel(g).toString(16).padStart(2, '0')}${channel(b).toString(16).padStart(2, '0')}`
  return { hex, visible: true }
}

export function spectralLines(lower: number, z = 1, upperMax = 8): Transition[] {
  const lines: Transition[] = []
  for (let upper = lower + 1; upper <= upperMax; upper += 1) {
    const line = hydrogenicTransition(upper, lower, z)
    if (line) lines.push(line)
  }
  return lines
}
