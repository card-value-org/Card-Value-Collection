import type { BadgeTone, CardGrade, Grader } from '@/types'

export const GRADE_TONES: Record<Grader, BadgeTone> = { PSA: 'psa', BGS: 'bgs', Raw: 'neutral' }

export function isSameGrade(a: CardGrade, b: CardGrade): boolean {
  return a.grader === b.grader && a.value === b.value
}
