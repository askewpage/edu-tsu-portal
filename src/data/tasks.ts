export type TaskKind = 'build' | 'identify' | 'config' | 'fill' | 'quantum' | 'levels' | 'numeric'

type Common = {
  id: string
  level: 1 | 2 | 3
  difficulty: 1 | 2 | 3
  title: string
  prompt: string
  topic: string
}

export type Task = Common &
  (
    | { kind: 'build'; protons: number; neutrons: number; electrons: number }
    | { kind: 'identify'; protons: number; neutrons: number; electrons: number }
    | { kind: 'config'; z: number; electrons: number }
    | { kind: 'fill'; subshell: string; boxes: number; electrons: number }
    | { kind: 'quantum'; n: number; l: number; label: string }
    | { kind: 'levels'; nInitial: number; nFinal: number }
    | { kind: 'numeric'; ask: 'wavelength' | 'energy'; z: number; nInitial: number; nFinal: number; unit: string }
    | { kind: 'slater'; z: number; electrons: number; orbital: string; unit: string }
    | { kind: 'symbol'; answers: string[]; explain: string }
  )

export const tasks: Task[] = [
  {
    id: 'build-carbon',
    level: 1,
    difficulty: 1,
    kind: 'build',
    title: 'Нейтральный углерод-12',
    prompt: 'Соберите нейтральный атом углерода-12. Нужны и элемент, и массовое число, и нулевой заряд.',
    topic: 'what-is-atom',
    protons: 6,
    neutrons: 6,
    electrons: 6,
  },
  {
    id: 'build-sodium-ion',
    level: 1,
    difficulty: 2,
    kind: 'build',
    title: 'Ион натрия-23',
    prompt: 'Соберите катион ²³Na⁺. Это не нейтральный натрий и не натрий-22.',
    topic: 'z-and-a',
    protons: 11,
    neutrons: 12,
    electrons: 10,
  },
  {
    id: 'build-chloride',
    level: 1,
    difficulty: 2,
    kind: 'build',
    title: 'Хлорид-35',
    prompt: 'Соберите анион ³⁵Cl⁻. Заряд определяется электронами, массовое число — нейтронами.',
    topic: 'ions',
    protons: 17,
    neutrons: 18,
    electrons: 18,
  },
  {
    id: 'identify-oxygen',
    level: 1,
    difficulty: 1,
    kind: 'identify',
    title: 'Элемент по частицам',
    prompt: 'В ядре 8 протонов и 8 нейтронов, вокруг 8 электронов. Назовите элемент символом или русским названием.',
    topic: 'particles',
    protons: 8,
    neutrons: 8,
    electrons: 8,
  },
  {
    id: 'identify-deuterium',
    level: 1,
    difficulty: 2,
    kind: 'identify',
    title: 'Тяжёлый водород',
    prompt: 'Частица содержит 1 протон, 1 нейтрон и 1 электрон. Какой это элемент? Изотоп другой, элемент тот же.',
    topic: 'isotopes',
    protons: 1,
    neutrons: 1,
    electrons: 1,
  },
  {
    id: 'config-oxygen',
    level: 1,
    difficulty: 1,
    kind: 'config',
    title: 'Конфигурация кислорода',
    prompt: 'Запишите конфигурацию нейтрального кислорода. Подойдут обычные цифры или верхние индексы.',
    topic: 'shells',
    z: 8,
    electrons: 8,
  },
  {
    id: 'config-chlorine',
    level: 2,
    difficulty: 2,
    kind: 'config',
    title: 'Хлор и его остов',
    prompt: 'Запишите конфигурацию нейтрального хлора полностью или через остов благородного газа.',
    topic: 'periodic-properties',
    z: 17,
    electrons: 17,
  },
  {
    id: 'trend-argon',
    level: 2,
    difficulty: 2,
    kind: 'symbol',
    title: 'Кто держит электрон крепче',
    prompt: 'В третьем периоде сравните натрий и аргон. У кого выше первая энергия ионизации? Введите символ или русское название. Подсказка в условии не спрятана: выбрать нужно из этих двух.',
    topic: 'periodic-properties',
    answers: ['Ar', 'аргон'],
    explain:
      'Вдоль периода эффективный заряд растёт, а новый главный слой ещё не открыт. У аргона первая энергия ионизации около 1521 кДж/моль, у натрия около 496 кДж/моль. Благородный газ замыкает период.',
  },
  {
    id: 'config-iron-ii',
    level: 2,
    difficulty: 3,
    kind: 'config',
    title: 'Катион железа(II)',
    prompt: 'Запишите основную конфигурацию Fe²⁺. Снимать электроны нужно с наибольшего n, а не «отменяя» правило Клечковского.',
    topic: 'configurations',
    z: 26,
    electrons: 24,
  },
  {
    id: 'config-chromium',
    level: 2,
    difficulty: 3,
    kind: 'config',
    title: 'Исключение хрома',
    prompt: 'Запишите основную конфигурацию нейтрального хрома. Здесь правило n + l не даёт верный ответ.',
    topic: 'aufbau',
    z: 24,
    electrons: 24,
  },
  {
    id: 'fill-carbon',
    level: 2,
    difficulty: 2,
    kind: 'fill',
    title: '2p углерода',
    prompt: 'Разместите 2 электрона по трём орбиталям 2p. Принцип Паули уже встроен в ячейку, правило Хунда — нет.',
    topic: 'pauli',
    subshell: '2p',
    boxes: 3,
    electrons: 2,
  },
  {
    id: 'fill-nitrogen',
    level: 2,
    difficulty: 2,
    kind: 'fill',
    title: '2p азота',
    prompt: 'Разместите 3 электрона по орбиталям 2p так, как в основном состоянии.',
    topic: 'hund',
    subshell: '2p',
    boxes: 3,
    electrons: 3,
  },
  {
    id: 'fill-oxygen',
    level: 2,
    difficulty: 3,
    kind: 'fill',
    title: '2p кислорода',
    prompt: 'Разместите 4 электрона на 2p. Одна пара уже неизбежна; остальные спины остаются параллельными.',
    topic: 'hund',
    subshell: '2p',
    boxes: 3,
    electrons: 4,
  },
  {
    id: 'quantum-3d',
    level: 2,
    difficulty: 2,
    kind: 'quantum',
    title: 'Числа 3d-электрона',
    prompt: 'Укажите допустимый набор n, l, mₗ и mₛ для одного 3d-электрона. Проекции можно выбрать любыми законными.',
    topic: 'quantum-numbers',
    n: 3,
    l: 2,
    label: '3d',
  },
  {
    id: 'quantum-2p',
    level: 3,
    difficulty: 2,
    kind: 'quantum',
    title: 'Числа 2p-электрона',
    prompt: 'Соберите набор квантовых чисел одного 2p-электрона. Состояние l = n невозможно.',
    topic: 'quantum-meaning',
    n: 2,
    l: 1,
    label: '2p',
  },
  {
    id: 'levels-halpha',
    level: 2,
    difficulty: 2,
    kind: 'levels',
    title: 'Красная линия Бальмера',
    prompt: 'Hα — красная линия водорода в серии Бальмера. Укажите начальный и конечный уровни испускания.',
    topic: 'transitions',
    nInitial: 3,
    nFinal: 2,
  },
  {
    id: 'wave-hbeta',
    level: 2,
    difficulty: 3,
    kind: 'numeric',
    title: 'Длина волны Hβ',
    prompt: 'Найдите вакуумную длину волны перехода водорода n = 4 → n = 2. Ответ в нанометрах.',
    topic: 'spectra',
    ask: 'wavelength',
    z: 1,
    nInitial: 4,
    nFinal: 2,
    unit: 'нм',
  },
  {
    id: 'energy-lyman',
    level: 3,
    difficulty: 3,
    kind: 'numeric',
    title: 'Фотон линии Лаймана',
    prompt: 'Найдите энергию фотона перехода водорода n = 2 → n = 1. Ответ в электронвольтах.',
    topic: 'spectra',
    ask: 'energy',
    z: 1,
    nInitial: 2,
    nFinal: 1,
    unit: 'эВ',
  },
  {
    id: 'slater-carbon',
    level: 3,
    difficulty: 2,
    kind: 'slater',
    title: 'Zeff углерода',
    prompt: 'Оцените по правилам Слейтера эффективный заряд, который чувствует 2p-электрон нейтрального углерода. Ответ — число, не заряд ядра. Лаборатория оболочек показывает те же шаги.',
    topic: 'shielding',
    z: 6,
    electrons: 6,
    orbital: '2p',
    unit: 'Zeff',
  },
]

export function taskById(id: string): Task | undefined {
  return tasks.find((task) => task.id === id)
}

export const difficultyLabel = ['', 'базовый', 'рабочий', 'жёсткий']
