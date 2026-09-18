// Ways the wrong answers can misbehave
export type SabotageType =
  | 'run-away'
  | 'fake-validation'
  | 'shrink'
  | 'evidence'
  | 'bear-fight'
  | 'justification'
  | 'arson-policy'
  | 'connection'
  | 'rephrase'
  | 'final-correction'


export interface Answer {
  text: string
  correct: boolean
}


export interface Question {
  id: number
  question: string
  context: string
  answers: Answer[]
  sabotage: SabotageType
}