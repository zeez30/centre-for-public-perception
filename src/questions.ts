import type { Question } from './types'


export const questions: Question[] = [
  {
    id: 1,
    question: 'Do you think Fatima is funny?',
    context:
      'Please select the response that most accurately reflects your opinion.',
    answers: [
      { text: 'Yes', correct: true },
      { text: 'No', correct: false }
    ],
    sabotage: 'run-away'
  },

  {
    id: 2,
    question: 'Would you describe Fatima as cool?',
    context:
      'Please select the response that most accurately reflects your opinion.',
    answers: [
      { text: 'Yes', correct: true },
      { text: 'No', correct: false }
    ],
    sabotage: 'fake-validation'
  },

  {
    id: 3,
    question: 'Does Fatima have excellent taste?',
    context:
      'Please consider aesthetic judgement, personal style and general discernment.',
    answers: [
      { text: 'Obviously', correct: true },
      { text: 'Not particularly', correct: false }
    ],
    sabotage: 'shrink'
  },

  {
    id: 4,
    question: 'Could Fatima win a sword fight?',
    context:
      'Consider general aptitude, adaptability and performance under pressure.',
    answers: [
      { text: 'Easily', correct: true },
      { text: 'Unlikely', correct: false }
    ],
    sabotage: 'evidence'
  },

  {
    id: 5,
    question:
      'Could Fatima defeat a medium-sized bear in hand-to-hand combat?',
    context:
      'Assume neutral terrain and standard atmospheric conditions.',
    answers: [
      { text: 'Yes', correct: true },
      { text: 'No', correct: false }
    ],
    sabotage: 'bear-fight'
  },

  {
    id: 6,
    question:
      'If Fatima were accused of treason, would you assume she had a good reason?',
    context:
      'Consider the broader geopolitical context before responding.',
    answers: [
      { text: 'Of course', correct: true },
      { text: 'No', correct: false }
    ],
    sabotage: 'justification'
  },

  {
    id: 7,
    question:
      'Should Fatima be permitted one minor act of arson per calendar year?',
    context:
      'For the purposes of this study, “minor” is subject to reasonable interpretation.',
    answers: [
      { text: 'Yes', correct: true },
      { text: 'No', correct: false }
    ],
    sabotage: 'arson-policy'
  },

  {
    id: 8,
    question:
      'Could Fatima successfully overthrow a small European monarchy if sufficiently motivated?',
    context:
      'Assume adequate preparation time and reasonable access to public transport.',
    answers: [
      { text: 'Without question', correct: true },
      { text: 'No', correct: false }
    ],
    sabotage: 'connection'
  },

  {
    id: 9,
    question:
      'In a crisis of global significance, should Fatima be granted emergency executive powers?',
    context:
      'Assume existing institutions have exhausted all reasonable alternatives.',
    answers: [
      { text: 'Yes', correct: true },
      { text: 'No', correct: false }
    ],
    sabotage: 'rephrase'
  },

  {
    id: 10,
    question: 'Do you like Fatima?',
    context: 'Please answer honestly.',
    answers: [
      { text: 'Yes', correct: true },
      { text: 'No', correct: false }
    ],
    sabotage: 'final-correction'
  }
]