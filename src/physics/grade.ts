import { formatConfig, configuration, sameConfiguration, slaterShielding } from './electrons'
import { hydrogenicTransition } from './hydrogen'
import { quantumRules, gradeBoxes, type BoxState } from './orbitals'
import { elementOf } from '../data/elements'

export type Grade = { ok: boolean; summary: string; detail: string }

export function gradeBuild(protons: number, neutrons: number, electrons: number, expected: { protons: number; neutrons: number; electrons: number }): Grade {
  const mismatches: string[] = []
  if (protons !== expected.protons) mismatches.push(`протонов ${protons}, нужно ${expected.protons}`)
  if (neutrons !== expected.neutrons) mismatches.push(`нейтронов ${neutrons}, нужно ${expected.neutrons}`)
  if (electrons !== expected.electrons) mismatches.push(`электронов ${electrons}, нужно ${expected.electrons}`)
  if (mismatches.length === 0) {
    return { ok: true, summary: 'Состав атома совпал с заданием.', detail: 'Заряд, массовое число и элемент определяются только этими тремя числами.' }
  }
  return {
    ok: false,
    summary: 'Состав пока не совпадает.',
    detail: mismatches.join('; ') + '.',
  }
}

export function gradeIdentify(answer: string, protons: number): Grade {
  const element = elementOf(protons)
  if (!element) return { ok: false, summary: 'Элемент не определён.', detail: 'Число протонов вне диапазона 1–118.' }
  const text = answer.trim().toLowerCase()
  const ok = text === element.symbol.toLowerCase() || text === element.name.toLowerCase()
  return ok
    ? { ok: true, summary: `Это ${element.name} (${element.symbol}).`, detail: 'Химический элемент задаёт число протонов, а не нейтронов и не электронов.' }
    : { ok: false, summary: 'Элемент определён неверно.', detail: `Число протонов Z = ${protons} задаёт элемент. Нейтроны меняют изотоп, электроны — заряд иона.` }
}

export function gradeConfig(answer: string, z: number, electrons: number): Grade {
  const expected = configuration(z, electrons)
  const expectedText = formatConfig(expected.fills, false)
  if (sameConfiguration(answer, expectedText)) {
    return {
      ok: true,
      summary: 'Конфигурация верна.',
      detail: `Эталон: ${formatConfig(expected.fills)}. Для катионов электроны снимаются с наибольшего n, а не в порядке, обратном Клечковскому.`,
    }
  }
  return {
    ok: false,
    summary: 'Конфигурация не совпала.',
    detail: `Ожидалось ${formatConfig(expected.fills)}. Допустима и краткая запись через благородный газ. Проверьте порядок снятия электронов у ионов.`,
  }
}

export function gradeQuantum(input: { n: number; l: number; ml: number; ms: number }, expected: { n: number; l: number }, label: string): Grade {
  const errors = quantumRules(input.n, input.l, input.ml, input.ms)
  if (input.n !== expected.n || input.l !== expected.l) {
    errors.push(`Для ${label} нужны n = ${expected.n} и l = ${expected.l}.`)
  }
  if (errors.length === 0) {
    return { ok: true, summary: 'Набор квантовых чисел допустим.', detail: 'mₗ и mₛ могут быть любыми внутри своих диапазонов: один электрон не занимает все проекции сразу.' }
  }
  return { ok: false, summary: 'Набор квантовых чисел недопустим.', detail: errors.join(' ') }
}

export function gradeFill(boxes: BoxState[], electrons: number): Grade {
  const result = gradeBoxes(boxes, electrons)
  if (result.ok) {
    return { ok: true, summary: 'Распределение согласовано с Паули и Хундом.', detail: 'Общий переворот всех спинов тоже верен: направление оси квантования выбирается произвольно.' }
  }
  return { ok: false, summary: 'Распределение нарушает правило.', detail: result.messages.join(' ') }
}

export function gradeLevels(nInitial: number, nFinal: number, expectedInitial: number, expectedFinal: number): Grade {
  if (nInitial === expectedInitial && nFinal === expectedFinal) {
    return { ok: true, summary: 'Переход указан верно.', detail: 'Стрелка испускания идёт с верхнего уровня на нижний. Поглощение — в обратную сторону.' }
  }
  return {
    ok: false,
    summary: 'Уровни перехода не те.',
    detail: `Нужен переход n = ${expectedInitial} → n = ${expectedFinal}. Серия определяется нижним уровнем, а не цветом подписи.`,
  }
}

export function gradeSymbol(answer: string, answers: string[], explain: string): Grade {
  const normalize = (value: string) => value.trim().toLowerCase().replaceAll('ё', 'е')
  const text = normalize(answer)
  if (answers.some((item) => normalize(item) === text)) {
    return { ok: true, summary: 'Выбор верный.', detail: explain }
  }
  return { ok: false, summary: 'Это не тот элемент.', detail: explain }
}

export function gradeSlater(value: number, z: number, electrons: number, orbital: string): Grade {
  const result = slaterShielding(z, configuration(z, electrons).fills, orbital)
  if (!result || !Number.isFinite(value)) {
    return {
      ok: false,
      summary: 'Нужно число Zeff.',
      detail: 'Введите эффективный заряд по правилам Слейтера, например 3,25. Это не заряд ядра и не заряд иона.',
    }
  }
  const tolerance = 0.05
  if (Math.abs(value - result.zEff) <= tolerance) {
    return {
      ok: true,
      summary: `Zeff ≈ ${result.zEff.toFixed(2)}.`,
      detail: `${result.steps.join(' ')} Это учебная оценка Слейтера, не расчёт Хартри–Фока.`,
    }
  }
  return {
    ok: false,
    summary: 'Оценка Zeff не совпала.',
    detail: `По правилам Слейтера получается ${result.zEff.toFixed(2)}. ${result.steps.join(' ')}`,
  }
}

export function gradeTransition(value: number, nInitial: number, nFinal: number, z: number, ask: 'wavelength' | 'energy'): Grade {
  const transition = hydrogenicTransition(nInitial, nFinal, z)
  if (!transition || !Number.isFinite(value)) {
    return { ok: false, summary: 'Нужно число.', detail: 'Введите длину волны в нанометрах или энергию в электронвольтах.' }
  }
  const expected = ask === 'wavelength' ? transition.wavelengthNm : transition.energyEv
  const tolerance = Math.max(ask === 'wavelength' ? 0.8 : 0.02, expected * 0.008)
  if (Math.abs(value - expected) <= tolerance) {
    return {
      ok: true,
      summary: 'Численный ответ в допуске.',
      detail: `Расчёт ресурса: ${expected.toFixed(ask === 'wavelength' ? 2 : 3)} ${ask === 'wavelength' ? 'нм' : 'эВ'}. ${transition.approximation}`,
    }
  }
  return {
    ok: false,
    summary: 'Число не совпало с расчётом.',
    detail: `По формуле Ридберга получается ${expected.toFixed(ask === 'wavelength' ? 2 : 3)} ${ask === 'wavelength' ? 'нм' : 'эВ'}. Допуск ${tolerance.toFixed(2)}. Проверьте, какой уровень нижний, и не перепутайте нм с м.`,
  }
}
