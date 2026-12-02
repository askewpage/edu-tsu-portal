import { describe, expect, it } from 'vitest'
import { configuration, formatConfig, parseConfig, sameConfiguration, slaterShielding } from './electrons'
import { elements } from '../data/elements'
import { hydrogenicTransition, levelEnergyEv } from './hydrogen'
import { gradeBoxes, mostProbableRadius, quantumRules, radialProfile, radialWave, sampleOrbital, waveValue } from './orbitals'
import { ionicCharge, massNumber, packNucleons, schematicMassNumber, weizsaecker } from './nucleus'
import { gradeConfig, gradeSlater, gradeSymbol, gradeTransition } from './grade'

describe('ядро', () => {
  it('считает массовое число и заряд', () => {
    expect(massNumber(11, 12)).toBe(23)
    expect(ionicCharge(11, 10)).toBe(1)
    expect(ionicCharge(17, 18)).toBe(-1)
  })

  it('рисует каждый нуклон внутри заданного радиуса', () => {
    const packed = packNucleons(26, 52, 70)
    expect(packed).toHaveLength(78)
    expect(packed.filter((item) => item.proton)).toHaveLength(26)
    for (const item of packed) {
      expect(Math.hypot(item.x, item.y) + item.radius).toBeLessThanOrEqual(70.01)
    }
  })

  it('не подменяет распространённый изотоп округлением атомного веса', () => {
    expect(schematicMassNumber(29, 63.546, 'weight')).toEqual({ massNumber: 63, source: 'abundant' })
    expect(schematicMassNumber(28, 58.693, 'weight').massNumber).toBe(58)
    expect(schematicMassNumber(63, 151.964, 'weight').massNumber).toBe(153)
    expect(schematicMassNumber(43, 98, 'number')).toEqual({ massNumber: 98, source: 'listed' })
  })

  it('даёт разумную энергию связи железа-56', () => {
    const iron = weizsaecker(26, 30)
    expect(iron).not.toBeNull()
    expect(iron!.perNucleon).toBeGreaterThan(8)
    expect(iron!.perNucleon).toBeLessThan(9.5)
  })
})

describe('электроны', () => {
  it('сводит конфигурацию каждого элемента к его Z', () => {
    for (const element of elements) {
      const count = parseConfig(element.config).reduce((sum, item) => sum + item.electrons, 0)
      expect(count, element.symbol).toBe(element.z)
    }
  })

  it('берёт исключения нейтральных атомов из справочника', () => {
    expect(formatConfig(configuration(24, 24).fills)).toContain('4s¹')
    expect(formatConfig(configuration(24, 24).fills)).toContain('3d⁵')
    expect(formatConfig(configuration(29, 29).fills)).toContain('4s¹')
    expect(formatConfig(configuration(29, 29).fills)).toContain('3d¹⁰')
  })

  it('снимает у катионов электроны с наибольшего n', () => {
    expect(formatConfig(configuration(26, 24).fills)).toBe('1s² 2s² 2p⁶ 3s² 3p⁶ 3d⁶')
    expect(formatConfig(configuration(29, 28).fills)).toBe('1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹⁰')
    expect(formatConfig(configuration(8, 8).fills)).toBe('1s² 2s² 2p⁴')
  })

  it('принимает краткую и склеенную запись конфигурации', () => {
    expect(sameConfiguration('[Ar] 3d6', '1s2 2s2 2p6 3s2 3p6 3d6')).toBe(true)
    expect(sameConfiguration('1s22s22p4', '1s² 2s² 2p⁴')).toBe(true)
    expect(sameConfiguration('1s2 2s2 2p4', '1s² 2s² 2p³')).toBe(false)
  })

  it('считает Zeff углерода по Слейтеру', () => {
    const carbon = configuration(6, 6).fills
    const shielding = slaterShielding(6, carbon, '2p')
    expect(shielding?.zEff).toBeCloseTo(3.25, 2)
  })
})

describe('водород', () => {
  it('даёт вакуумную длину волны H-альфа', () => {
    const line = hydrogenicTransition(3, 2, 1)
    expect(line?.kind).toBe('emission')
    expect(line?.series).toBe('Бальмера')
    expect(line!.wavelengthNm).toBeGreaterThan(656.2)
    expect(line!.wavelengthNm).toBeLessThan(656.6)
  })

  it('относит альфу Пашена в инфракрасную область, а He⁺ — в дальний ультрафиолет', () => {
    const paschen = hydrogenicTransition(4, 3, 1)!
    expect(paschen.wavelengthNm).toBeGreaterThan(1800)
    expect(paschen.wavelengthNm).toBeLessThan(1900)
    const heliumIon = hydrogenicTransition(2, 1, 2)!
    expect(heliumIon.wavelengthNm).toBeGreaterThan(30)
    expect(heliumIon.wavelengthNm).toBeLessThan(31)
  })

  it('согласует энергию уровня и фотон', () => {
    const line = hydrogenicTransition(2, 1, 1)!
    const gap = levelEnergyEv(2, 1) - levelEnergyEv(1, 1)
    expect(line.energyEv).toBeCloseTo(gap, 6)
    expect(line.wavelengthNm).toBeGreaterThan(121)
    expect(line.wavelengthNm).toBeLessThan(122)
  })
})

describe('орбитали', () => {
  it('воспроизводит R10(0) = 2 и R20(0) = 1/√2', () => {
    expect(radialWave(1, 0, 0)).toBeCloseTo(2, 8)
    expect(radialWave(2, 0, 0)).toBeCloseTo(1 / Math.sqrt(2), 8)
    expect(radialWave(2, 1, 0)).toBeCloseTo(0, 8)
  })

  it('находит наиболее вероятные радиусы 1s и 2p', () => {
    expect(mostProbableRadius(1, 0)).toBeCloseTo(1, 1)
    expect(mostProbableRadius(2, 0)).toBeCloseTo(5.24, 1)
    expect(mostProbableRadius(2, 1)).toBeCloseTo(4, 1)
    expect(mostProbableRadius(3, 2)).toBeCloseTo(9, 1)
    expect(mostProbableRadius(4, 3)).toBeCloseTo(16, 0)
    const peakOf = (n: number, l: number) => radialProfile(n, l, 1, 400).reduce((best, sample) => (sample.density > best.density ? sample : best))
    expect(peakOf(1, 0).r).toBeCloseTo(1, 1)
    expect(peakOf(2, 1).r).toBeCloseTo(4, 1)
  })

  it('собирает две доли 2pz', () => {
    const axis = waveValue('2pz', 2, 1, 0, 0, 4) ** 2
    const node = waveValue('2pz', 2, 1, 4, 0, 0) ** 2
    expect(axis).toBeGreaterThan(node * 20)
    const points = sampleOrbital('2pz', 1500)
    const mid = points.filter((point) => Math.abs(point.z) < 0.4).length
    expect(points.length).toBeGreaterThan(400)
    expect(mid / points.length).toBeLessThan(0.2)
  })

  it('отличает правило Хунда от спаривания', () => {
    expect(gradeBoxes([1, 1, 0], 2).ok).toBe(true)
    expect(gradeBoxes([3, 0, 0], 2).ok).toBe(false)
    expect(quantumRules(2, 1, -1, 0.5)).toEqual([])
    expect(quantumRules(2, 2, 0, 0.5).length).toBeGreaterThan(0)
  })
})

describe('проверка заданий', () => {
  it('объясняет неверную конфигурацию и принимает длину волны', () => {
    expect(gradeConfig('1s2 2s2 2p6 3s2 3p6 4s2 3d4', 26, 24).ok).toBe(false)
    const line = hydrogenicTransition(4, 2, 1)!
    expect(gradeTransition(line.wavelengthNm, 4, 2, 1, 'wavelength').ok).toBe(true)
    expect(gradeTransition(line.wavelengthNm * 2, 4, 2, 1, 'wavelength').ok).toBe(false)
    expect(gradeSlater(3.25, 6, 6, '2p').ok).toBe(true)
    expect(gradeSlater(6, 6, 6, '2p').ok).toBe(false)
    expect(gradeSymbol('Ar', ['Ar', 'аргон'], 'разбор').ok).toBe(true)
    expect(gradeSymbol('натрий', ['Ar', 'аргон'], 'разбор').ok).toBe(false)
  })
})
