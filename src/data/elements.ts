// Свойства элементов: Periodic-Table-JSON (Bowserinator), сводка по Wikipedia / стандартным таблицам.
// https://github.com/Bowserinator/Periodic-Table-JSON
// massKind "weight" — стандартный атомный вес; "number" — массовое число представительного изотопа.
// radiusPm — ковалентный радиус одинарной связи, пм. en — электроотрицательность по Полингу.
// ieKj — первая энергия ионизации, кДж/моль. Пустые поля означают отсутствие надёжного значения в источнике.

export type MassKind = 'weight' | 'number'
export type ElementCategory =
  | 'nonmetal'
  | 'noble'
  | 'alkali'
  | 'alkaline'
  | 'metalloid'
  | 'post-transition'
  | 'transition'
  | 'lanthanide'
  | 'actinide'
  | 'unknown'

export type ElementRecord = {
  z: number
  symbol: string
  name: string
  mass: number
  massKind: MassKind
  period: number
  group: number
  x: number
  y: number
  category: ElementCategory
  block: string
  config: string
  en: number | null
  ieKj: number | null
  radiusPm: number | null
}

export const categoryLabel: Record<ElementCategory, string> = {
  nonmetal: 'неметалл',
  noble: 'благородный газ',
  alkali: 'щелочной металл',
  alkaline: 'щёлочноземельный металл',
  metalloid: 'металлоид',
  'post-transition': 'постпереходный металл',
  transition: 'переходный металл',
  lanthanide: 'лантаноид',
  actinide: 'актиноид',
  unknown: 'свойства не установлены',
}

export const elements: ElementRecord[] = [
  {z:1,symbol:'H',name:'Водород',mass:1.008,massKind:'weight',period:1,group:1,x:1,y:1,category:'nonmetal',block:'s',config:'1s1',en:2.2,ieKj:1312,radiusPm:32.0},
  {z:2,symbol:'He',name:'Гелий',mass:4.0026022,massKind:'weight',period:1,group:18,x:18,y:1,category:'noble',block:'s',config:'1s2',en:null,ieKj:2372.3,radiusPm:46.0},
  {z:3,symbol:'Li',name:'Литий',mass:6.94,massKind:'weight',period:2,group:1,x:1,y:2,category:'alkali',block:'s',config:'1s2 2s1',en:0.98,ieKj:520.2,radiusPm:133.0},
  {z:4,symbol:'Be',name:'Бериллий',mass:9.01218315,massKind:'weight',period:2,group:2,x:2,y:2,category:'alkaline',block:'s',config:'1s2 2s2',en:1.57,ieKj:899.5,radiusPm:102.0},
  {z:5,symbol:'B',name:'Бор',mass:10.81,massKind:'weight',period:2,group:13,x:13,y:2,category:'metalloid',block:'p',config:'1s2 2s2 2p1',en:2.04,ieKj:800.6,radiusPm:85.0},
  {z:6,symbol:'C',name:'Углерод',mass:12.011,massKind:'weight',period:2,group:14,x:14,y:2,category:'nonmetal',block:'p',config:'1s2 2s2 2p2',en:2.55,ieKj:1086.5,radiusPm:75.0},
  {z:7,symbol:'N',name:'Азот',mass:14.007,massKind:'weight',period:2,group:15,x:15,y:2,category:'nonmetal',block:'p',config:'1s2 2s2 2p3',en:3.04,ieKj:1402.3,radiusPm:71.0},
  {z:8,symbol:'O',name:'Кислород',mass:15.999,massKind:'weight',period:2,group:16,x:16,y:2,category:'nonmetal',block:'p',config:'1s2 2s2 2p4',en:3.44,ieKj:1313.9,radiusPm:63.0},
  {z:9,symbol:'F',name:'Фтор',mass:18.9984031636,massKind:'weight',period:2,group:17,x:17,y:2,category:'nonmetal',block:'p',config:'1s2 2s2 2p5',en:3.98,ieKj:1681,radiusPm:64.0},
  {z:10,symbol:'Ne',name:'Неон',mass:20.17976,massKind:'weight',period:2,group:18,x:18,y:2,category:'noble',block:'p',config:'1s2 2s2 2p6',en:null,ieKj:2080.7,radiusPm:67.0},
  {z:11,symbol:'Na',name:'Натрий',mass:22.989769282,massKind:'weight',period:3,group:1,x:1,y:3,category:'alkali',block:'s',config:'1s2 2s2 2p6 3s1',en:0.93,ieKj:495.8,radiusPm:155.0},
  {z:12,symbol:'Mg',name:'Магний',mass:24.305,massKind:'weight',period:3,group:2,x:2,y:3,category:'alkaline',block:'s',config:'1s2 2s2 2p6 3s2',en:1.31,ieKj:737.7,radiusPm:139.0},
  {z:13,symbol:'Al',name:'Алюминий',mass:26.98153857,massKind:'weight',period:3,group:13,x:13,y:3,category:'post-transition',block:'p',config:'1s2 2s2 2p6 3s2 3p1',en:1.61,ieKj:577.5,radiusPm:126.0},
  {z:14,symbol:'Si',name:'Кремний',mass:28.085,massKind:'weight',period:3,group:14,x:14,y:3,category:'metalloid',block:'p',config:'1s2 2s2 2p6 3s2 3p2',en:1.9,ieKj:786.5,radiusPm:116.0},
  {z:15,symbol:'P',name:'Фосфор',mass:30.9737619985,massKind:'weight',period:3,group:15,x:15,y:3,category:'nonmetal',block:'p',config:'1s2 2s2 2p6 3s2 3p3',en:2.19,ieKj:1011.8,radiusPm:111.0},
  {z:16,symbol:'S',name:'Сера',mass:32.06,massKind:'weight',period:3,group:16,x:16,y:3,category:'nonmetal',block:'p',config:'1s2 2s2 2p6 3s2 3p4',en:2.58,ieKj:999.6,radiusPm:103.0},
  {z:17,symbol:'Cl',name:'Хлор',mass:35.45,massKind:'weight',period:3,group:17,x:17,y:3,category:'nonmetal',block:'p',config:'1s2 2s2 2p6 3s2 3p5',en:3.16,ieKj:1251.2,radiusPm:99.0},
  {z:18,symbol:'Ar',name:'Аргон',mass:39.9481,massKind:'weight',period:3,group:18,x:18,y:3,category:'noble',block:'p',config:'1s2 2s2 2p6 3s2 3p6',en:null,ieKj:1520.6,radiusPm:96.0},
  {z:19,symbol:'K',name:'Калий',mass:39.09831,massKind:'weight',period:4,group:1,x:1,y:4,category:'alkali',block:'s',config:'1s2 2s2 2p6 3s2 3p6 4s1',en:0.82,ieKj:418.8,radiusPm:196.0},
  {z:20,symbol:'Ca',name:'Кальций',mass:40.0784,massKind:'weight',period:4,group:2,x:2,y:4,category:'alkaline',block:'s',config:'1s2 2s2 2p6 3s2 3p6 4s2',en:1,ieKj:589.8,radiusPm:171.0},
  {z:21,symbol:'Sc',name:'Скандий',mass:44.9559085,massKind:'weight',period:4,group:3,x:3,y:4,category:'transition',block:'d',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d1',en:1.36,ieKj:633.1,radiusPm:148.0},
  {z:22,symbol:'Ti',name:'Титан',mass:47.8671,massKind:'weight',period:4,group:4,x:4,y:4,category:'transition',block:'d',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d2',en:1.54,ieKj:658.8,radiusPm:136.0},
  {z:23,symbol:'V',name:'Ванадий',mass:50.94151,massKind:'weight',period:4,group:5,x:5,y:4,category:'transition',block:'d',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d3',en:1.63,ieKj:650.9,radiusPm:134.0},
  {z:24,symbol:'Cr',name:'Хром',mass:51.99616,massKind:'weight',period:4,group:6,x:6,y:4,category:'transition',block:'d',config:'1s2 2s2 2p6 3s2 3p6 4s1 3d5',en:1.66,ieKj:652.9,radiusPm:122.0},
  {z:25,symbol:'Mn',name:'Марганец',mass:54.9380443,massKind:'weight',period:4,group:7,x:7,y:4,category:'transition',block:'d',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d5',en:1.55,ieKj:717.3,radiusPm:119.0},
  {z:26,symbol:'Fe',name:'Железо',mass:55.8452,massKind:'weight',period:4,group:8,x:8,y:4,category:'transition',block:'d',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d6',en:1.83,ieKj:762.5,radiusPm:116.0},
  {z:27,symbol:'Co',name:'Кобальт',mass:58.9331944,massKind:'weight',period:4,group:9,x:9,y:4,category:'transition',block:'d',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d7',en:1.88,ieKj:760.4,radiusPm:111.0},
  {z:28,symbol:'Ni',name:'Никель',mass:58.69344,massKind:'weight',period:4,group:10,x:10,y:4,category:'transition',block:'d',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d8',en:1.91,ieKj:737.1,radiusPm:110.0},
  {z:29,symbol:'Cu',name:'Медь',mass:63.5463,massKind:'weight',period:4,group:11,x:11,y:4,category:'transition',block:'d',config:'1s2 2s2 2p6 3s2 3p6 4s1 3d10',en:1.9,ieKj:745.5,radiusPm:112.0},
  {z:30,symbol:'Zn',name:'Цинк',mass:65.382,massKind:'weight',period:4,group:12,x:12,y:4,category:'transition',block:'d',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10',en:1.65,ieKj:906.4,radiusPm:118.0},
  {z:31,symbol:'Ga',name:'Галлий',mass:69.7231,massKind:'weight',period:4,group:13,x:13,y:4,category:'post-transition',block:'p',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p1',en:1.81,ieKj:578.8,radiusPm:124.0},
  {z:32,symbol:'Ge',name:'Германий',mass:72.6308,massKind:'weight',period:4,group:14,x:14,y:4,category:'metalloid',block:'p',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p2',en:2.01,ieKj:762,radiusPm:121.0},
  {z:33,symbol:'As',name:'Мышьяк',mass:74.9215956,massKind:'weight',period:4,group:15,x:15,y:4,category:'metalloid',block:'p',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p3',en:2.18,ieKj:947,radiusPm:121.0},
  {z:34,symbol:'Se',name:'Селен',mass:78.9718,massKind:'weight',period:4,group:16,x:16,y:4,category:'nonmetal',block:'p',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p4',en:2.55,ieKj:941,radiusPm:116.0},
  {z:35,symbol:'Br',name:'Бром',mass:79.904,massKind:'weight',period:4,group:17,x:17,y:4,category:'nonmetal',block:'p',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p5',en:2.96,ieKj:1139.9,radiusPm:114.0},
  {z:36,symbol:'Kr',name:'Криптон',mass:83.7982,massKind:'weight',period:4,group:18,x:18,y:4,category:'noble',block:'p',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6',en:3,ieKj:1350.8,radiusPm:117.0},
  {z:37,symbol:'Rb',name:'Рубидий',mass:85.46783,massKind:'weight',period:5,group:1,x:1,y:5,category:'alkali',block:'s',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s1',en:0.82,ieKj:403,radiusPm:210.0},
  {z:38,symbol:'Sr',name:'Стронций',mass:87.621,massKind:'weight',period:5,group:2,x:2,y:5,category:'alkaline',block:'s',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2',en:0.95,ieKj:549.5,radiusPm:185.0},
  {z:39,symbol:'Y',name:'Иттрий',mass:88.905842,massKind:'weight',period:5,group:3,x:3,y:5,category:'transition',block:'d',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d1',en:1.22,ieKj:600,radiusPm:163.0},
  {z:40,symbol:'Zr',name:'Цирконий',mass:91.2242,massKind:'weight',period:5,group:4,x:4,y:5,category:'transition',block:'d',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d2',en:1.33,ieKj:640.1,radiusPm:154.0},
  {z:41,symbol:'Nb',name:'Ниобий',mass:92.906372,massKind:'weight',period:5,group:5,x:5,y:5,category:'transition',block:'d',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s1 4d4',en:1.6,ieKj:652.1,radiusPm:147.0},
  {z:42,symbol:'Mo',name:'Молибден',mass:95.951,massKind:'weight',period:5,group:6,x:6,y:5,category:'transition',block:'d',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s1 4d5',en:2.16,ieKj:684.3,radiusPm:138.0},
  {z:43,symbol:'Tc',name:'Технеций',mass:98,massKind:'number',period:5,group:7,x:7,y:5,category:'transition',block:'d',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d5',en:1.9,ieKj:702,radiusPm:128.0},
  {z:44,symbol:'Ru',name:'Рутений',mass:101.072,massKind:'weight',period:5,group:8,x:8,y:5,category:'transition',block:'d',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s1 4d7',en:2.2,ieKj:710.2,radiusPm:125.0},
  {z:45,symbol:'Rh',name:'Родий',mass:102.905502,massKind:'weight',period:5,group:9,x:9,y:5,category:'transition',block:'d',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s1 4d8',en:2.28,ieKj:719.7,radiusPm:125.0},
  {z:46,symbol:'Pd',name:'Палладий',mass:106.421,massKind:'weight',period:5,group:10,x:10,y:5,category:'transition',block:'d',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 4d10',en:2.2,ieKj:804.4,radiusPm:120.0},
  {z:47,symbol:'Ag',name:'Серебро',mass:107.86822,massKind:'weight',period:5,group:11,x:11,y:5,category:'transition',block:'d',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s1 4d10',en:1.93,ieKj:731,radiusPm:128.0},
  {z:48,symbol:'Cd',name:'Кадмий',mass:112.4144,massKind:'weight',period:5,group:12,x:12,y:5,category:'transition',block:'d',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10',en:1.69,ieKj:867.8,radiusPm:136.0},
  {z:49,symbol:'In',name:'Индий',mass:114.8181,massKind:'weight',period:5,group:13,x:13,y:5,category:'post-transition',block:'p',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p1',en:1.78,ieKj:558.3,radiusPm:142.0},
  {z:50,symbol:'Sn',name:'Олово',mass:118.7107,massKind:'weight',period:5,group:14,x:14,y:5,category:'post-transition',block:'p',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p2',en:1.96,ieKj:708.6,radiusPm:140.0},
  {z:51,symbol:'Sb',name:'Сурьма',mass:121.7601,massKind:'weight',period:5,group:15,x:15,y:5,category:'metalloid',block:'p',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p3',en:2.05,ieKj:834,radiusPm:140.0},
  {z:52,symbol:'Te',name:'Теллур',mass:127.603,massKind:'weight',period:5,group:16,x:16,y:5,category:'metalloid',block:'p',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p4',en:2.1,ieKj:869.3,radiusPm:136.0},
  {z:53,symbol:'I',name:'Иод',mass:126.904473,massKind:'weight',period:5,group:17,x:17,y:5,category:'nonmetal',block:'p',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p5',en:2.66,ieKj:1008.4,radiusPm:133.0},
  {z:54,symbol:'Xe',name:'Ксенон',mass:131.2936,massKind:'weight',period:5,group:18,x:18,y:5,category:'noble',block:'p',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6',en:2.6,ieKj:1170.4,radiusPm:131.0},
  {z:55,symbol:'Cs',name:'Цезий',mass:132.905451966,massKind:'weight',period:6,group:1,x:1,y:6,category:'alkali',block:'s',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s1',en:0.79,ieKj:375.7,radiusPm:232.0},
  {z:56,symbol:'Ba',name:'Барий',mass:137.3277,massKind:'weight',period:6,group:2,x:2,y:6,category:'alkaline',block:'s',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2',en:0.89,ieKj:502.9,radiusPm:196.0},
  {z:57,symbol:'La',name:'Лантан',mass:138.905477,massKind:'weight',period:6,group:3,x:3,y:9,category:'lanthanide',block:'f',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 5d1',en:1.1,ieKj:538.1,radiusPm:180.0},
  {z:58,symbol:'Ce',name:'Церий',mass:140.1161,massKind:'weight',period:6,group:3,x:4,y:9,category:'lanthanide',block:'f',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 5d1 4f1',en:1.12,ieKj:534.4,radiusPm:163.0},
  {z:59,symbol:'Pr',name:'Празеодим',mass:140.907662,massKind:'weight',period:6,group:3,x:5,y:9,category:'lanthanide',block:'f',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f3',en:1.13,ieKj:527,radiusPm:176.0},
  {z:60,symbol:'Nd',name:'Неодим',mass:144.2423,massKind:'weight',period:6,group:3,x:6,y:9,category:'lanthanide',block:'f',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f4',en:1.14,ieKj:533.1,radiusPm:174.0},
  {z:61,symbol:'Pm',name:'Прометий',mass:145,massKind:'number',period:6,group:3,x:7,y:9,category:'lanthanide',block:'f',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f5',en:1.13,ieKj:540,radiusPm:173.0},
  {z:62,symbol:'Sm',name:'Самарий',mass:150.362,massKind:'weight',period:6,group:3,x:8,y:9,category:'lanthanide',block:'f',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f6',en:1.17,ieKj:544.5,radiusPm:172.0},
  {z:63,symbol:'Eu',name:'Европий',mass:151.9641,massKind:'weight',period:6,group:3,x:9,y:9,category:'lanthanide',block:'f',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f7',en:1.2,ieKj:547.1,radiusPm:168.0},
  {z:64,symbol:'Gd',name:'Гадолиний',mass:157.253,massKind:'weight',period:6,group:3,x:10,y:9,category:'lanthanide',block:'f',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f7 5d1',en:1.2,ieKj:593.4,radiusPm:169.0},
  {z:65,symbol:'Tb',name:'Тербий',mass:158.925352,massKind:'weight',period:6,group:3,x:11,y:9,category:'lanthanide',block:'f',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f9',en:1.1,ieKj:565.8,radiusPm:168.0},
  {z:66,symbol:'Dy',name:'Диспрозий',mass:162.5001,massKind:'weight',period:6,group:3,x:12,y:9,category:'lanthanide',block:'f',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f10',en:1.22,ieKj:573,radiusPm:167.0},
  {z:67,symbol:'Ho',name:'Гольмий',mass:164.930332,massKind:'weight',period:6,group:3,x:13,y:9,category:'lanthanide',block:'f',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f11',en:1.23,ieKj:581,radiusPm:166.0},
  {z:68,symbol:'Er',name:'Эрбий',mass:167.2593,massKind:'weight',period:6,group:3,x:14,y:9,category:'lanthanide',block:'f',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f12',en:1.24,ieKj:589.3,radiusPm:165.0},
  {z:69,symbol:'Tm',name:'Тулий',mass:168.934222,massKind:'weight',period:6,group:3,x:15,y:9,category:'lanthanide',block:'f',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f13',en:1.25,ieKj:596.7,radiusPm:164.0},
  {z:70,symbol:'Yb',name:'Иттербий',mass:173.0451,massKind:'weight',period:6,group:3,x:16,y:9,category:'lanthanide',block:'f',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14',en:1.1,ieKj:603.4,radiusPm:170.0},
  {z:71,symbol:'Lu',name:'Лютеций',mass:174.96681,massKind:'weight',period:6,group:3,x:17,y:9,category:'lanthanide',block:'d',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d1',en:1.27,ieKj:523.5,radiusPm:162.0},
  {z:72,symbol:'Hf',name:'Гафний',mass:178.492,massKind:'weight',period:6,group:4,x:4,y:6,category:'transition',block:'d',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d2',en:1.3,ieKj:658.5,radiusPm:152.0},
  {z:73,symbol:'Ta',name:'Тантал',mass:180.947882,massKind:'weight',period:6,group:5,x:5,y:6,category:'transition',block:'d',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d3',en:1.5,ieKj:761,radiusPm:146.0},
  {z:74,symbol:'W',name:'Вольфрам',mass:183.841,massKind:'weight',period:6,group:6,x:6,y:6,category:'transition',block:'d',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d4',en:2.36,ieKj:770,radiusPm:137.0},
  {z:75,symbol:'Re',name:'Рений',mass:186.2071,massKind:'weight',period:6,group:7,x:7,y:6,category:'transition',block:'d',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d5',en:1.9,ieKj:760,radiusPm:131.0},
  {z:76,symbol:'Os',name:'Осмий',mass:190.233,massKind:'weight',period:6,group:8,x:8,y:6,category:'transition',block:'d',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d6',en:2.2,ieKj:840,radiusPm:129.0},
  {z:77,symbol:'Ir',name:'Иридий',mass:192.2173,massKind:'weight',period:6,group:9,x:9,y:6,category:'transition',block:'d',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d7',en:2.2,ieKj:880,radiusPm:122.0},
  {z:78,symbol:'Pt',name:'Платина',mass:195.0849,massKind:'weight',period:6,group:10,x:10,y:6,category:'transition',block:'d',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s1 4f14 5d9',en:2.28,ieKj:870,radiusPm:123.0},
  {z:79,symbol:'Au',name:'Золото',mass:196.9665695,massKind:'weight',period:6,group:11,x:11,y:6,category:'transition',block:'d',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s1 4f14 5d10',en:2.54,ieKj:890.1,radiusPm:124.0},
  {z:80,symbol:'Hg',name:'Ртуть',mass:200.5923,massKind:'weight',period:6,group:12,x:12,y:6,category:'transition',block:'d',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10',en:2,ieKj:1007.1,radiusPm:133.0},
  {z:81,symbol:'Tl',name:'Таллий',mass:204.38,massKind:'weight',period:6,group:13,x:13,y:6,category:'post-transition',block:'p',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p1',en:1.62,ieKj:589.4,radiusPm:144.0},
  {z:82,symbol:'Pb',name:'Свинец',mass:207.21,massKind:'weight',period:6,group:14,x:14,y:6,category:'post-transition',block:'p',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p2',en:1.87,ieKj:715.6,radiusPm:144.0},
  {z:83,symbol:'Bi',name:'Висмут',mass:208.980401,massKind:'weight',period:6,group:15,x:15,y:6,category:'post-transition',block:'p',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p3',en:2.02,ieKj:703,radiusPm:151.0},
  {z:84,symbol:'Po',name:'Полоний',mass:209,massKind:'number',period:6,group:16,x:16,y:6,category:'post-transition',block:'p',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p4',en:2,ieKj:812.1,radiusPm:145.0},
  {z:85,symbol:'At',name:'Астат',mass:210,massKind:'number',period:6,group:17,x:17,y:6,category:'metalloid',block:'p',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p5',en:2.2,ieKj:899.003,radiusPm:147.0},
  {z:86,symbol:'Rn',name:'Радон',mass:222,massKind:'number',period:6,group:18,x:18,y:6,category:'noble',block:'p',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6',en:2.2,ieKj:1037,radiusPm:142.0},
  {z:87,symbol:'Fr',name:'Франций',mass:223,massKind:'number',period:7,group:1,x:1,y:7,category:'alkali',block:'s',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s1',en:0.79,ieKj:380,radiusPm:null},
  {z:88,symbol:'Ra',name:'Радий',mass:226,massKind:'number',period:7,group:2,x:2,y:7,category:'alkaline',block:'s',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2',en:0.9,ieKj:509.3,radiusPm:201.0},
  {z:89,symbol:'Ac',name:'Актиний',mass:227,massKind:'number',period:7,group:3,x:3,y:10,category:'actinide',block:'f',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 6d1',en:1.1,ieKj:499,radiusPm:186.0},
  {z:90,symbol:'Th',name:'Торий',mass:232.03774,massKind:'weight',period:7,group:3,x:4,y:10,category:'actinide',block:'f',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 6d2',en:1.3,ieKj:587,radiusPm:175.0},
  {z:91,symbol:'Pa',name:'Протактиний',mass:231.035882,massKind:'weight',period:7,group:3,x:5,y:10,category:'actinide',block:'f',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f2 6d1',en:1.5,ieKj:568,radiusPm:169.0},
  {z:92,symbol:'U',name:'Уран',mass:238.028913,massKind:'weight',period:7,group:3,x:6,y:10,category:'actinide',block:'f',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f3 6d1',en:1.38,ieKj:597.6,radiusPm:170.0},
  {z:93,symbol:'Np',name:'Нептуний',mass:237,massKind:'number',period:7,group:3,x:7,y:10,category:'actinide',block:'f',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f4 6d1',en:1.36,ieKj:604.5,radiusPm:171.0},
  {z:94,symbol:'Pu',name:'Плутоний',mass:244,massKind:'number',period:7,group:3,x:8,y:10,category:'actinide',block:'f',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f6',en:1.28,ieKj:584.7,radiusPm:172.0},
  {z:95,symbol:'Am',name:'Америций',mass:243,massKind:'number',period:7,group:3,x:9,y:10,category:'actinide',block:'f',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f7',en:1.13,ieKj:578,radiusPm:166.0},
  {z:96,symbol:'Cm',name:'Кюрий',mass:247,massKind:'number',period:7,group:3,x:10,y:10,category:'actinide',block:'f',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f7 6d1',en:1.28,ieKj:581,radiusPm:166.0},
  {z:97,symbol:'Bk',name:'Берклий',mass:247,massKind:'number',period:7,group:3,x:11,y:10,category:'actinide',block:'f',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f9',en:1.3,ieKj:601,radiusPm:null},
  {z:98,symbol:'Cf',name:'Калифорний',mass:251,massKind:'number',period:7,group:3,x:12,y:10,category:'actinide',block:'f',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f10',en:1.3,ieKj:608,radiusPm:null},
  {z:99,symbol:'Es',name:'Эйнштейний',mass:252,massKind:'number',period:7,group:3,x:13,y:10,category:'actinide',block:'f',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f11',en:1.3,ieKj:619,radiusPm:null},
  {z:100,symbol:'Fm',name:'Фермий',mass:257,massKind:'number',period:7,group:3,x:14,y:10,category:'actinide',block:'f',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f12',en:1.3,ieKj:627,radiusPm:null},
  {z:101,symbol:'Md',name:'Менделевий',mass:258,massKind:'number',period:7,group:3,x:15,y:10,category:'actinide',block:'f',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f13',en:1.3,ieKj:635,radiusPm:null},
  {z:102,symbol:'No',name:'Нобелий',mass:259,massKind:'number',period:7,group:3,x:16,y:10,category:'actinide',block:'f',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f14',en:1.3,ieKj:642,radiusPm:null},
  {z:103,symbol:'Lr',name:'Лоуренсий',mass:266,massKind:'number',period:7,group:3,x:17,y:10,category:'actinide',block:'d',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f14 7p1',en:1.3,ieKj:470,radiusPm:null},
  {z:104,symbol:'Rf',name:'Резерфордий',mass:267,massKind:'number',period:7,group:4,x:4,y:7,category:'transition',block:'d',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f14 6d2',en:null,ieKj:580,radiusPm:null},
  {z:105,symbol:'Db',name:'Дубний',mass:268,massKind:'number',period:7,group:5,x:5,y:7,category:'transition',block:'d',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f14 6d3',en:null,ieKj:null,radiusPm:null},
  {z:106,symbol:'Sg',name:'Сиборгий',mass:269,massKind:'number',period:7,group:6,x:6,y:7,category:'transition',block:'d',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f14 6d4',en:null,ieKj:null,radiusPm:null},
  {z:107,symbol:'Bh',name:'Борий',mass:270,massKind:'number',period:7,group:7,x:7,y:7,category:'transition',block:'d',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f14 6d5',en:null,ieKj:null,radiusPm:null},
  {z:108,symbol:'Hs',name:'Хассий',mass:269,massKind:'number',period:7,group:8,x:8,y:7,category:'transition',block:'d',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f14 6d6',en:null,ieKj:null,radiusPm:null},
  {z:109,symbol:'Mt',name:'Мейтнерий',mass:278,massKind:'number',period:7,group:9,x:9,y:7,category:'unknown',block:'d',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f14 6d7',en:null,ieKj:null,radiusPm:null},
  {z:110,symbol:'Ds',name:'Дармштадтий',mass:281,massKind:'number',period:7,group:10,x:10,y:7,category:'unknown',block:'d',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f14 6d8',en:null,ieKj:null,radiusPm:null},
  {z:111,symbol:'Rg',name:'Рентгений',mass:282,massKind:'number',period:7,group:11,x:11,y:7,category:'unknown',block:'d',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f14 6d9',en:null,ieKj:null,radiusPm:null},
  {z:112,symbol:'Cn',name:'Коперниций',mass:285,massKind:'number',period:7,group:12,x:12,y:7,category:'transition',block:'d',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f14 6d10',en:null,ieKj:null,radiusPm:null},
  {z:113,symbol:'Nh',name:'Нихоний',mass:286,massKind:'number',period:7,group:13,x:13,y:7,category:'unknown',block:'p',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f14 6d10 7p1',en:null,ieKj:null,radiusPm:null},
  {z:114,symbol:'Fl',name:'Флеровий',mass:289,massKind:'number',period:7,group:14,x:14,y:7,category:'post-transition',block:'p',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f14 6d10 7p2',en:null,ieKj:null,radiusPm:null},
  {z:115,symbol:'Mc',name:'Московий',mass:289,massKind:'number',period:7,group:15,x:15,y:7,category:'unknown',block:'p',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f14 6d10 7p3',en:null,ieKj:null,radiusPm:null},
  {z:116,symbol:'Lv',name:'Ливерморий',mass:293,massKind:'number',period:7,group:16,x:16,y:7,category:'unknown',block:'p',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f14 6d10 7p4',en:null,ieKj:null,radiusPm:null},
  {z:117,symbol:'Ts',name:'Теннессин',mass:294,massKind:'number',period:7,group:17,x:17,y:7,category:'unknown',block:'p',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f14 6d10 7p5',en:null,ieKj:null,radiusPm:null},
  {z:118,symbol:'Og',name:'Оганесон',mass:294,massKind:'number',period:7,group:18,x:18,y:7,category:'unknown',block:'p',config:'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f14 6d10 7p6',en:null,ieKj:null,radiusPm:null},
]

export const elementByZ = new Map(elements.map((element) => [element.z, element]))

export function elementOf(z: number): ElementRecord | undefined {
  return elementByZ.get(z)
}
