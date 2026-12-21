import { describe, expect, it } from 'vitest'
import { glossaryParts } from './glossary'
import { topics } from './topics'

function terms(text: string) {
  return glossaryParts(text).flatMap(part => part.entry ? [[part.text, part.entry.title]] : [])
}

describe('Словарь лекций', () => {
  it('находит фамилии, варианты написания и падежи', () => {
    expect(terms('Дальтон, Далльтон, Томсон, Резерфорда и Бора.')).toEqual([
      ['Дальтон', 'Джон Дальтон'], ['Далльтон', 'Джон Дальтон'],
      ['Томсон', 'Джозеф Джон Томсон'], ['Резерфорда', 'Эрнест Резерфорд'], ['Бора', 'Нильс Бор'],
    ])
  })

  it('выделяет полные термины и не задевает части других слов', () => {
    expect(terms('Атомный номер, массовое число, электронной оболочки и p-орбитали; забор, атомарный.')).toEqual([
      ['Атомный номер', 'Атомный номер'], ['массовое число', 'Массовое число'],
      ['электронной оболочки', 'Электронная оболочка'], ['p-орбитали', 'Орбиталь'],
    ])
  })

  it('обрабатывает повторные упоминания, сохраняя исходный текст каждой лекции', () => {
    expect(terms('Атом, атом и атома.')).toHaveLength(3)
    for (const topic of topics) {
      const fields = [topic.title, topic.lead, ...topic.paragraphs, topic.further, ...topic.formulas?.map(formula => formula.meaning) ?? []]
      expect(fields.some(field => terms(field).length > 0), topic.id).toBe(true)
      for (const field of fields) expect(glossaryParts(field).map(part => part.text).join('')).toBe(field)
    }
  })
})
