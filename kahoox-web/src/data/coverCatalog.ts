import {
  Airplane,
  Atom,
  Bank,
  Barbell,
  Basketball,
  BookOpen,
  Books,
  Brain,
  Bug,
  Butterfly,
  Calculator,
  Camera,
  Car,
  ChartBar,
  ChatCircleText,
  Code,
  Coins,
  Compass,
  Confetti,
  Cpu,
  Dna,
  Feather,
  FilmSlate,
  FirstAid,
  Flag,
  Flask,
  ForkKnife,
  Function,
  GameController,
  Ghost,
  Gift,
  GlobeHemisphereWest,
  Heartbeat,
  Laptop,
  Leaf,
  Lightbulb,
  Lightning,
  Magnet,
  MapTrifold,
  MaskHappy,
  MathOperations,
  Microscope,
  Mountains,
  MusicNotes,
  Palette,
  PawPrint,
  PencilSimple,
  Percent,
  Pizza,
  Planet,
  Popcorn,
  PuzzlePiece,
  Question,
  Recycle,
  Robot,
  Rocket,
  Ruler,
  Scales,
  Scroll,
  SoccerBall,
  Sparkle,
  Star,
  Sun,
  Tooth,
  Translate,
  Tree,
  Trophy,
  Crown,
  type Icon as PhosphorIcon,
} from '@phosphor-icons/react'

/**
 * Paletas fijas (iguales en tema claro y oscuro, como los colores de
 * respuesta). `cover`: fondo + color del icono duotono; `dot`: color sólido.
 */
const palettes = {
  amber: {
    cover: 'bg-gradient-to-br from-[#FFE7A8] to-[#FABC2F] text-[#4A2C00]',
    dot: 'bg-[#D89E00]',
    accent: 'text-[#D89E00]',
  },
  purple: {
    cover: 'bg-gradient-to-br from-[#EBDDFF] to-[#CDB4FF] text-[#2E006A]',
    dot: 'bg-[#7C4DCC]',
    accent: 'text-[#9A6BFF]',
  },
  blue: {
    cover: 'bg-gradient-to-br from-[#D8E6FF] to-[#9FC3FF] text-[#00265C]',
    dot: 'bg-[#1368CE]',
    accent: 'text-[#3B8CF0]',
  },
  red: {
    cover: 'bg-gradient-to-br from-[#FFDAD6] to-[#FFA8A0] text-[#5C0010]',
    dot: 'bg-[#E21B3C]',
    accent: 'text-[#F0435F]',
  },
  green: {
    cover: 'bg-gradient-to-br from-[#D6F5C6] to-[#9ED985] text-[#0D3800]',
    dot: 'bg-[#26890C]',
    accent: 'text-[#3DA51F]',
  },
  teal: {
    cover: 'bg-gradient-to-br from-[#CCF3EF] to-[#86D6CE] text-[#00382F]',
    dot: 'bg-[#00897B]',
    accent: 'text-[#16A897]',
  },
  pink: {
    cover: 'bg-gradient-to-br from-[#FFDCEE] to-[#FFADD5] text-[#5B0038]',
    dot: 'bg-[#C2185B]',
    accent: 'text-[#E04A8A]',
  },
} as const

export type CoverPalette = (typeof palettes)[keyof typeof palettes]

export type QuizCoverOption = {
  key: string
  label: string
  Icon: PhosphorIcon
  palette: CoverPalette
}

export type CoverCategory = {
  label: string
  options: QuizCoverOption[]
}

const option = (
  key: string,
  label: string,
  Icon: PhosphorIcon,
  palette: keyof typeof palettes,
): QuizCoverOption => ({ key, label, Icon, palette: palettes[palette] })

export const COVER_CATEGORIES: CoverCategory[] = [
  {
    label: 'General',
    options: [
      option('general', 'General', Question, 'purple'),
      option('cultura', 'Cultura general', Lightbulb, 'amber'),
      option('logica', 'Lógica', Brain, 'pink'),
      option('acertijos', 'Acertijos', PuzzlePiece, 'teal'),
      option('trivia', 'Trivia', Trophy, 'amber'),
      option('destacado', 'Destacado', Star, 'purple'),
    ],
  },
  {
    label: 'Matemáticas',
    options: [
      option('matematicas', 'Matemáticas', Calculator, 'amber'),
      option('aritmetica', 'Aritmética', MathOperations, 'blue'),
      option('algebra', 'Álgebra', Function, 'purple'),
      option('geometria', 'Geometría', Ruler, 'green'),
      option('estadistica', 'Estadística', ChartBar, 'teal'),
      option('porcentajes', 'Porcentajes', Percent, 'red'),
    ],
  },
  {
    label: 'Ciencias',
    options: [
      option('ciencias', 'Ciencias', Microscope, 'teal'),
      option('biologia', 'Biología', Dna, 'green'),
      option('quimica', 'Química', Flask, 'pink'),
      option('fisica', 'Física', Atom, 'blue'),
      option('astronomia', 'Astronomía', Planet, 'purple'),
      option('espacio', 'Espacio', Rocket, 'red'),
      option('energia', 'Energía', Lightning, 'amber'),
      option('magnetismo', 'Magnetismo', Magnet, 'red'),
    ],
  },
  {
    label: 'Naturaleza',
    options: [
      option('naturaleza', 'Naturaleza', Leaf, 'green'),
      option('animales', 'Animales', PawPrint, 'amber'),
      option('insectos', 'Insectos', Bug, 'green'),
      option('mariposas', 'Mariposas', Butterfly, 'pink'),
      option('bosques', 'Bosques', Tree, 'green'),
      option('clima', 'Clima', Sun, 'amber'),
      option('relieve', 'Relieve', Mountains, 'blue'),
      option('reciclaje', 'Reciclaje', Recycle, 'teal'),
    ],
  },
  {
    label: 'Ciencias sociales',
    options: [
      option('historia', 'Historia', Scroll, 'amber'),
      option('geografia', 'Geografía', GlobeHemisphereWest, 'blue'),
      option('mapas', 'Mapas', MapTrifold, 'teal'),
      option('paises', 'Países', Flag, 'red'),
      option('civica', 'Cívica', Scales, 'purple'),
      option('economia', 'Economía', Coins, 'amber'),
      option('monarquias', 'Reyes y reinas', Crown, 'amber'),
      option('exploracion', 'Exploración', Compass, 'teal'),
      option('instituciones', 'Instituciones', Bank, 'blue'),
    ],
  },
  {
    label: 'Lenguaje',
    options: [
      option('literatura', 'Literatura', BookOpen, 'purple'),
      option('lectura', 'Lectura', Books, 'blue'),
      option('escritura', 'Escritura', PencilSimple, 'blue'),
      option('poesia', 'Poesía', Feather, 'pink'),
      option('idiomas', 'Idiomas', Translate, 'teal'),
      option('lengua', 'Lengua', ChatCircleText, 'pink'),
    ],
  },
  {
    label: 'Arte y cultura',
    options: [
      option('arte', 'Arte', Palette, 'pink'),
      option('musica', 'Música', MusicNotes, 'purple'),
      option('cine', 'Cine', FilmSlate, 'red'),
      option('fotografia', 'Fotografía', Camera, 'blue'),
      option('teatro', 'Teatro', MaskHappy, 'pink'),
      option('cultura-pop', 'Cultura pop', Popcorn, 'red'),
    ],
  },
  {
    label: 'Tecnología',
    options: [
      option('informatica', 'Informática', Laptop, 'blue'),
      option('programacion', 'Programación', Code, 'purple'),
      option('robotica', 'Robótica', Robot, 'teal'),
      option('hardware', 'Hardware', Cpu, 'green'),
      option('videojuegos', 'Videojuegos', GameController, 'red'),
    ],
  },
  {
    label: 'Deportes y salud',
    options: [
      option('deportes', 'Deportes', SoccerBall, 'green'),
      option('baloncesto', 'Baloncesto', Basketball, 'amber'),
      option('educacion-fisica', 'Educación física', Barbell, 'red'),
      option('salud', 'Salud', Heartbeat, 'red'),
      option('primeros-auxilios', 'Primeros auxilios', FirstAid, 'red'),
      option('higiene', 'Higiene dental', Tooth, 'blue'),
      option('cocina', 'Cocina', ForkKnife, 'amber'),
      option('alimentacion', 'Alimentación', Pizza, 'amber'),
    ],
  },
  {
    label: 'Celebraciones y más',
    options: [
      option('fiestas', 'Fiestas', Confetti, 'pink'),
      option('navidad', 'Navidad', Gift, 'red'),
      option('halloween', 'Halloween', Ghost, 'purple'),
      option('viajes', 'Viajes', Airplane, 'blue'),
      option('transporte', 'Transporte', Car, 'teal'),
      option('sorpresa', 'Sorpresa', Sparkle, 'purple'),
    ],
  },
]

export const COVER_OPTIONS = COVER_CATEGORIES.flatMap(
  (category) => category.options,
)

const byKey = new Map(COVER_OPTIONS.map((item) => [item.key, item]))

// Claves anteriores (Material Symbols) que pueden seguir guardadas.
const LEGACY_KEYS: Record<string, string> = {
  biology: 'biologia',
  history: 'historia',
  math: 'matematicas',
  literature: 'literatura',
}

export const DEFAULT_COVER_KEY = 'general'

export function isCoverKey(key: unknown): key is string {
  return typeof key === 'string' && (byKey.has(key) || key in LEGACY_KEYS)
}

export function getCoverOption(key: string | undefined): QuizCoverOption {
  const resolved = key ? (LEGACY_KEYS[key] ?? key) : DEFAULT_COVER_KEY
  return byKey.get(resolved) ?? byKey.get(DEFAULT_COVER_KEY)!
}

/** Portada por defecto: la primera de cada categoría, rotando por id. */
const DERIVED_KEYS = COVER_CATEGORIES.map((category) => category.options[0].key)

export function derivedCoverKey(id: number): string {
  return DERIVED_KEYS[Math.abs(id) % DERIVED_KEYS.length]
}
