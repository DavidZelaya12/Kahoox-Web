import type {
  AnswerColor,
  AnswerOption,
  AnswerShape,
  HistorySession,
  Player,
  Question,
  Quiz,
  Room,
  SessionResult,
  Teacher,
} from './types'

const option = (
  id: string,
  text: string,
  color: AnswerColor,
  shape: AnswerShape,
  isCorrect = false,
): AnswerOption => ({
  id,
  text,
  color,
  shape,
  isCorrect,
})

const player = (
  id: string,
  nickname: string,
  initials: string,
  avatarColor: string,
): Player => ({
  id,
  nickname,
  initials,
  avatarColor,
  score: 0,
  streak: 0,
  accuracy: 0,
  rank: 0,
})

export const mockTeacher: Teacher = {
  id: 'teacher-maria',
  fullName: 'María González',
  email: 'maria.gonzalez@colegio.edu',
  institution: 'Instituto Cervantes',
  plan: 'Plan Escolar',
  status: 'Activa',
}

const treatyQuestion: Question = {
  id: 'q-treaty',
  prompt:
    '¿Cuál de los siguientes tratados puso fin oficialmente a la Primera Guerra Mundial en 1919?',
  category: 'Historia Universal',
  points: 1000,
  timeLimitSeconds: 20,
  options: [
    option('o-treaty-1', 'Tratado de Versalles', 'red', 'triangle', true),
    option('o-treaty-2', 'Tratado de Tordesillas', 'blue', 'diamond'),
    option('o-treaty-3', 'Paz de Westfalia', 'amber', 'circle'),
    option('o-treaty-4', 'Tratado de Utrecht', 'green', 'square'),
  ],
}

const mathQuestions: Question[] = [
  {
    id: 'q-math-1',
    prompt: '¿Cuál es el resultado de 12 × 8?',
    category: 'Matemáticas',
    points: 1000,
    timeLimitSeconds: 20,
    options: [
      option('o-math-1-1', '84', 'red', 'triangle'),
      option('o-math-1-2', '96', 'blue', 'diamond', true),
      option('o-math-1-3', '104', 'amber', 'circle'),
      option('o-math-1-4', '88', 'green', 'square'),
    ],
  },
  {
    id: 'q-math-2',
    prompt: '¿Cuántos lados tiene un hexágono?',
    category: 'Matemáticas',
    points: 1000,
    timeLimitSeconds: 20,
    options: [
      option('o-math-2-1', '5', 'red', 'triangle'),
      option('o-math-2-2', '6', 'blue', 'diamond', true),
      option('o-math-2-3', '7', 'amber', 'circle'),
      option('o-math-2-4', '8', 'green', 'square'),
    ],
  },
  {
    id: 'q-math-3',
    prompt:
      'Si un triángulo tiene dos ángulos de 60°, ¿cuánto mide el tercer ángulo?',
    category: 'Matemáticas',
    points: 1000,
    timeLimitSeconds: 30,
    options: [
      option('o-math-3-1', '60°', 'red', 'triangle', true),
      option('o-math-3-2', '90°', 'blue', 'diamond'),
      option('o-math-3-3', '45°', 'amber', 'circle'),
      option('o-math-3-4', '30°', 'green', 'square'),
    ],
  },
  {
    id: 'q-math-4',
    prompt: '¿Cuál es la raíz cuadrada de 144?',
    category: 'Matemáticas',
    points: 1000,
    timeLimitSeconds: 20,
    options: [
      option('o-math-4-1', '10', 'red', 'triangle'),
      option('o-math-4-2', '11', 'blue', 'diamond'),
      option('o-math-4-3', '12', 'amber', 'circle', true),
      option('o-math-4-4', '14', 'green', 'square'),
    ],
  },
  {
    id: 'q-math-5',
    prompt: '¿Qué fracción es equivalente a 0,5?',
    category: 'Matemáticas',
    points: 1000,
    timeLimitSeconds: 20,
    options: [
      option('o-math-5-1', '1/4', 'red', 'triangle'),
      option('o-math-5-2', '1/2', 'blue', 'diamond', true),
      option('o-math-5-3', '2/5', 'amber', 'circle'),
      option('o-math-5-4', '3/4', 'green', 'square'),
    ],
  },
  {
    id: 'q-math-6',
    prompt: '¿Cuál es el perímetro de un cuadrado de 5 cm de lado?',
    category: 'Matemáticas',
    points: 1000,
    timeLimitSeconds: 20,
    options: [
      option('o-math-6-1', '10 cm', 'red', 'triangle'),
      option('o-math-6-2', '15 cm', 'blue', 'diamond'),
      option('o-math-6-3', '20 cm', 'amber', 'circle', true),
      option('o-math-6-4', '25 cm', 'green', 'square'),
    ],
  },
  {
    id: 'q-math-7',
    prompt: 'Resuelve la ecuación: 3x + 5 = 20',
    category: 'Matemáticas',
    points: 1000,
    timeLimitSeconds: 30,
    options: [
      option('o-math-7-1', 'x = 3', 'red', 'triangle'),
      option('o-math-7-2', 'x = 5', 'blue', 'diamond', true),
      option('o-math-7-3', 'x = 7', 'amber', 'circle'),
      option('o-math-7-4', 'x = 15', 'green', 'square'),
    ],
  },
]

export const mockQuizzes: Quiz[] = [
  {
    id: 'biologia-celular',
    title: 'Biología Celular 101',
    subject: 'Biología',
    description:
      'Estructura de la membrana, organelos eucariotas y procesos de mitosis.',
    questionCount: 12,
    updatedLabel: 'Editado hace 2 días',
    coverTone: 'biology',
    status: 'published',
    questions: [],
  },
  {
    id: 'historia-universal',
    title: 'Historia Universal: Edad Moderna',
    subject: 'Historia',
    description:
      'Revolución Industrial, tratados del siglo XIX y geopolítica contemporánea.',
    questionCount: 10,
    updatedLabel: 'Editado hace 5 días',
    coverTone: 'history',
    status: 'published',
    questions: [treatyQuestion],
  },
  {
    id: 'algebra-lineal',
    title: 'Álgebra Lineal y Matrices',
    subject: 'Matemáticas',
    description:
      'Operaciones con determinantes, sistemas de ecuaciones y vectores propios.',
    questionCount: 10,
    updatedLabel: 'Editado hace 1 semana',
    coverTone: 'math',
    status: 'published',
    questions: [],
  },
  {
    id: 'literatura-siglo-xx',
    title: 'Literatura del Siglo XX',
    subject: 'Literatura',
    description:
      'Realismo mágico, vanguardias latinoamericanas y análisis de textos clave.',
    questionCount: 20,
    updatedLabel: 'Editado hace 3 semanas',
    coverTone: 'literature',
    status: 'published',
    questions: [],
  },
  {
    id: 'repaso-matematicas',
    title: 'Repaso de Matemáticas',
    subject: 'Matemáticas',
    description:
      'Repaso de operaciones, geometría y álgebra para preparar la clase.',
    questionCount: 7,
    updatedLabel: 'Editado hoy',
    coverTone: 'math',
    status: 'draft',
    questions: mathQuestions,
  },
]

export const mockRoom: Room = {
  pin: '482910',
  quizId: 'historia-universal',
  status: 'waiting',
  playerCount: 24,
}

export const mockNicknameSuggestions = [
  'AstroQuiz',
  'MenteBrillante',
  'Turbo10',
] as const

export const mockReservedNicknames: string[] = [
  'rayoveloz',
  'admin',
  'administrador',
  'docente',
  'kahux',
  'moderador',
  'profesor',
  'profe',
] as const

export const mockWaitingPlayers: Player[] = [
  player('p-01', 'Sofía M.', 'SM', '#46178f'),
  player('p-02', 'Mateo R.', 'MR', '#1368ce'),
  player('p-03', 'Lucía G.', 'LG', '#fabc2f'),
  player('p-04', 'Diego P.', 'DP', '#7c3aed'),
  player('p-05', 'Valentina S.', 'VS', '#005cbc'),
  player('p-06', 'Álvaro T.', 'AT', '#d89e00'),
  player('p-07', 'Camila N.', 'CN', '#8b5cf6'),
  player('p-08', 'Hugo F.', 'HF', '#0ea5e9'),
  player('p-09', 'Paula V.', 'PV', '#f59e0b'),
  player('p-10', 'Javier L.', 'JL', '#a855f7'),
  player('p-11', 'Elena B.', 'EB', '#2563eb'),
  player('p-12', 'Marcos D.', 'MD', '#f2b705'),
  player('p-13', 'Noa C.', 'NC', '#7c3aed'),
  player('p-14', 'Iker Z.', 'IZ', '#38bdf8'),
  player('p-15', 'Carla H.', 'CH', '#eab308'),
  player('p-16', 'Bruno K.', 'BK', '#8b5cf6'),
  player('p-17', 'Alba Q.', 'AQ', '#2563eb'),
  player('p-18', 'Leo W.', 'LW', '#f59e0b'),
  player('p-19', 'Sara J.', 'SJ', '#a855f7'),
  player('p-20', 'Daniel O.', 'DO', '#3b82f6'),
  player('p-21', 'Martina E.', 'ME', '#fabc2f'),
  player('p-22', 'Gonzalo U.', 'GU', '#8b5cf6'),
  player('p-23', 'Irene Y.', 'IY', '#38bdf8'),
  player('p-24', 'Tomás A.', 'TA', '#f59e0b'),
]

export const mockFinalLeaderboard: Player[] = [
  {
    id: 'p-01',
    nickname: 'Diego R.',
    initials: 'DR',
    avatarColor: '#46178f',
    score: 10120,
    streak: 8,
    accuracy: 92,
    rank: 1,
    previousRank: 2,
  },
  {
    id: 'p-02',
    nickname: 'Sofía M.',
    initials: 'SM',
    avatarColor: '#2e006a',
    score: 9450,
    streak: 6,
    accuracy: 85,
    rank: 2,
    previousRank: 1,
  },
  {
    id: 'p-03',
    nickname: 'Valeria L.',
    initials: 'VL',
    avatarColor: '#7c3aed',
    score: 8890,
    streak: 5,
    accuracy: 80,
    rank: 3,
    previousRank: 3,
  },
  {
    id: 'p-04',
    nickname: 'Mateo G.',
    initials: 'MG',
    avatarColor: '#1368ce',
    score: 8340,
    streak: 4,
    accuracy: 75,
    rank: 4,
    previousRank: 5,
  },
  {
    id: 'p-05',
    nickname: 'Lucía P.',
    initials: 'LP',
    avatarColor: '#005cbc',
    score: 7910,
    streak: 3,
    accuracy: 75,
    rank: 5,
    previousRank: 4,
  },
  {
    id: 'p-06',
    nickname: 'Andrés V.',
    initials: 'AV',
    avatarColor: '#d89e00',
    score: 7420,
    streak: 3,
    accuracy: 70,
    rank: 6,
    previousRank: 6,
  },
  {
    id: 'p-07',
    nickname: 'Camila T.',
    initials: 'CT',
    avatarColor: '#26890c',
    score: 6880,
    streak: 2,
    accuracy: 65,
    rank: 7,
    previousRank: 8,
  },
  {
    id: 'p-08',
    nickname: 'Javier S.',
    initials: 'JS',
    avatarColor: '#e21b3c',
    score: 6150,
    streak: 2,
    accuracy: 60,
    rank: 8,
    previousRank: 7,
  },
]

export const mockCurrentPlayer: Player = mockFinalLeaderboard[1]

export const mockHistorySessions: HistorySession[] = [
  {
    id: 'session-biology',
    pin: '371845',
    quizId: 'biologia-celular',
    quizTitle: 'Biología Celular 101',
    dateLabel: '14 may 2025',
    playerCount: 28,
    accuracy: 84,
  },
  {
    id: 'session-history',
    pin: '529604',
    quizId: 'historia-universal',
    quizTitle: 'Historia Universal',
    dateLabel: '11 may 2025',
    playerCount: 34,
    accuracy: 76,
  },
  {
    id: 'session-algebra',
    pin: '604217',
    quizId: 'algebra-lineal',
    quizTitle: 'Álgebra Lineal y Matrices',
    dateLabel: '06 may 2025',
    playerCount: 22,
    accuracy: 81,
  },
  {
    id: 'session-literature',
    pin: '218930',
    quizId: 'literatura-siglo-xx',
    quizTitle: 'Literatura del Siglo XX',
    dateLabel: '29 abr 2025',
    playerCount: 31,
    accuracy: 88,
  },
]

export const mockSessionResult: SessionResult = {
  id: 'session-live-482910',
  quizId: 'historia-universal',
  quizTitle: 'Historia Universal: Edad Moderna',
  playerCount: 24,
  questionCount: 10,
  accuracy: 76,
  leaderboard: mockFinalLeaderboard,
  questionAccuracy: [
    { questionId: 'q-01', label: 'P1', accuracy: 92 },
    { questionId: 'q-02', label: 'P2', accuracy: 88 },
    { questionId: 'q-03', label: 'P3', accuracy: 75 },
    { questionId: 'q-04', label: 'P4', accuracy: 46 },
    { questionId: 'q-05', label: 'P5', accuracy: 83 },
    { questionId: 'q-06', label: 'P6', accuracy: 71 },
    { questionId: 'q-07', label: 'P7', accuracy: 96 },
    { questionId: 'q-08', label: 'P8', accuracy: 54 },
    { questionId: 'q-09', label: 'P9', accuracy: 80 },
    { questionId: 'q-10', label: 'P10', accuracy: 75 },
  ],
}

export const mockLiveQuestion: Question = treatyQuestion
