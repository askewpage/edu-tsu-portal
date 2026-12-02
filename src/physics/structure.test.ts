import { describe, expect, it } from 'vitest'
import { elements } from '../data/elements'
import { configuration, electronCount, formatConfig } from './electrons'
import { diagramSubshells, electronsInSpinBoxes, hundBoxes, splitCore } from './structure'

describe('электронное строение', () => {
  it('оставляет у резерфордия хвост 7s² 5f¹⁴ 6d²', () => {
    const fills = configuration(104, 104).fills
    expect(formatConfig(fills)).toContain('7s²')
    expect(formatConfig(fills)).toContain('5f¹⁴')
    expect(formatConfig(fills)).toContain('6d²')
    const tail = splitCore(fills).valence.map((item) => item.id)
    expect(tail).toEqual(['7s', '5f', '6d'])
  })

  it('расставляет спины по Хунду', () => {
    const carbon = hundBoxes(2, 6)
    expect(carbon.map((box) => [box.up, box.down])).toEqual([
      [true, false],
      [true, false],
      [false, false],
    ])
    const oxygen = hundBoxes(4, 6)
    expect(oxygen.filter((box) => box.up && box.down)).toHaveLength(1)
    expect(electronsInSpinBoxes(oxygen)).toBe(4)
    const chromium = configuration(24, 24).fills
    const d = chromium.find((item) => item.id === '3d')
    const s = chromium.find((item) => item.id === '4s')
    expect(hundBoxes(d?.electrons ?? 0, 10).filter((box) => box.up && !box.down)).toHaveLength(5)
    expect(hundBoxes(s?.electrons ?? 0, 2).filter((box) => box.up && !box.down)).toHaveLength(1)
  })

  it('собирает конфигурацию каждого элемента от водорода до оганесона', () => {
    expect(elements).toHaveLength(118)
    for (const element of elements) {
      const fills = configuration(element.z, element.z).fills
      expect(electronCount(fills), element.symbol).toBe(element.z)
      expect(diagramSubshells(fills, 'energy').length).toBeGreaterThan(0)
    }
  })

  it('меняет порядок ячеек, не меняя состав', () => {
    const fills = configuration(6, 6).fills
    expect(diagramSubshells(fills, 'n').map((item) => item.id)).toEqual(['2s', '2p', '1s'])
    expect(diagramSubshells(fills, 'energy').map((item) => item.id)).toEqual(['2p', '2s', '1s'])
  })
})
