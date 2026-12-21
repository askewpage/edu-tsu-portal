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
    prompt: 'Соберите катион ²³Na⁺. Учтите число протонов, нейтронов и заряд иона.',
    topic: 'z-and-a',
    protons: 11,
    neutrons: 12,
    electrons: 10,
  },
  {
    id: 'config-iron-ii',
    level: 2,
    difficulty: 3,
    kind: 'config',
    title: 'Катион железа(II)',
    prompt: 'Запишите основную конфигурацию Fe²⁺. Помните, что при образовании катиона железа первыми удаляются внешние электроны.',
    topic: 'configurations',
    z: 26,
    electrons: 24,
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
    id: 'orbital-shape',
    level: 3,
    difficulty: 1,
    kind: 'symbol',
    title: 'Форма электронного облака',
    prompt: 'У какой подоболочки орбитали имеют две направленные доли: s или p? Введите букву.',
    topic: 'probability-orbitals',
    answers: ['p', 'р'],
    explain: 'p-орбиталь имеет две доли и узловую плоскость между ними. s-орбиталь сферически симметрична.',
  },
  {
    id: 'shielding-compare',
    level: 3,
    difficulty: 2,
    kind: 'symbol',
    title: 'Внешний электрон щелочного металла',
    prompt: 'Сравните литий и натрий. У какого элемента внешний электрон слабее притягивается к ядру и легче удаляется? Введите символ или название.',
    topic: 'shielding',
    answers: ['Na', 'натрий'],
    explain: 'У натрия больше внутренних оболочек, а внешний электрон находится дальше от ядра. Экранирование ослабляет притяжение, поэтому первая энергия ионизации натрия меньше, чем лития.',
  },
]

export function taskById(id: string): Task | undefined {
  return tasks.find((task) => task.id === id)
}

export const difficultyLabel = ['', 'базовый', 'средний', 'повышенный']
