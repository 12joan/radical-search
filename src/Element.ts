import { capitalise, cleanString } from './utils'

const WK_NAME_SCORE = 1
const NAME_SCORE = 0.75
const SYNONYM_SCORE = 0.75

const PREFIX_SCORE_FACTOR = 0.75
const NON_FIRST_WORD_SCORE_FACTOR = 0.75
const SUB_ELEMENT_SCORE_FACTOR = 0.75

export interface ElementMatch {
  element: Element
  value: string
  score: number
  newMatchState: ElementMatchState
}

/**
 * Internal state to be accumulated between consecutive calls of Element.match
 * to avoid using the same matchable string more times than it appears.
 */
export interface ElementMatchState {
  /** @private */
  matchableStringUsageCounts: Map<string, number>
}

interface MatchableString {
  value: string
  score: number
  count: number
  regExp: RegExp
}

export class Element {
  name: string
  count: number
  synonyms: string[]
  wkNames: string[]
  subElements: Element[]
  deepElementCount: number

  protected matchableStrings: MatchableString[]

  constructor(options: {
    name: string
    count?: number
    synonyms?: string[]
    wkNames?: string[]
    subElements?: Element[]
  }) {
    this.name = options.name
    this.count = options.count ?? 1
    this.synonyms = options.synonyms ?? []
    this.wkNames = options.wkNames ?? []
    this.subElements = options.subElements ?? []
    this.deepElementCount = this.getDeepElementCount()
    this.matchableStrings = this.getMatchableStrings()
  }

  toString() {
    return capitalise(this.wkNames.at(0) ?? this.name)
  }

  match(
    query: string,
    options: { previousState?: ElementMatchState } = {}
  ): ElementMatch | null {
    const { previousState } = options
    const { matchableStringUsageCounts = new Map() } = previousState ?? {}

    const matches: MatchableString[] = this.matchableStrings.flatMap(
      candidate => {
        const previousUses =
          matchableStringUsageCounts.get(candidate.value) ?? 0
        if (previousUses >= candidate.count) return []

        if (candidate.regExp.test(query)) return candidate

        if (candidate.value.startsWith(query))
          return {
            ...candidate,
            value: query,
            score: candidate.score * PREFIX_SCORE_FACTOR,
          }

        return []
      }
    )
    if (!matches.length) return null

    const maxScore = Math.max(...matches.map(m => m.score))
    const maxScoreMatches = matches.filter(m => m.score === maxScore)

    const maxLength = Math.max(...maxScoreMatches.map(m => m.value.length))
    const bestMatch =
      maxScoreMatches.find(m => m.value.length === maxLength) ?? null
    if (!bestMatch) return null
    const { value, score } = bestMatch

    const previousUses = matchableStringUsageCounts.get(value) ?? 0
    matchableStringUsageCounts.set(value, previousUses + 1)

    return {
      element: this,
      value,
      score,
      newMatchState: { matchableStringUsageCounts },
    }
  }

  private getMatchableStrings() {
    return [
      ...this.wkNames.flatMap(value =>
        this.getMatchableStringsForName(value, WK_NAME_SCORE)
      ),
      ...this.getMatchableStringsForName(this.name, NAME_SCORE),
      ...this.synonyms.flatMap(value =>
        this.getMatchableStringsForName(value, SYNONYM_SCORE)
      ),
      ...this.subElements.flatMap(subElement =>
        subElement.matchableStrings.map(matchableString => ({
          ...matchableString,
          score: matchableString.score * SUB_ELEMENT_SCORE_FACTOR,
          count: matchableString.count * this.count,
        }))
      ),
    ]
  }

  private getDeepElementCount() {
    return this.subElements.reduce((sum, e) => sum + e.deepElementCount, 1)
  }

  private getMatchableStringsForName(
    baseValue: string,
    baseScore: number
  ): MatchableString[] {
    const cleanedValue = cleanString(baseValue)
    const matchableString = createMatchableString({
      value: cleanedValue,
      score: baseScore,
      count: this.count,
    })

    const words = cleanedValue.split(' ')
    if (words.length > 1)
      return [
        matchableString,
        ...words.map(word =>
          createMatchableString({
            value: word,
            score: baseScore * NON_FIRST_WORD_SCORE_FACTOR,
            count: this.count,
          })
        ),
      ]

    return [matchableString]
  }
}

function createMatchableString(
  options: Omit<MatchableString, 'regExp'>
): MatchableString {
  return {
    ...options,
    regExp: new RegExp(`^${RegExp.escape(options.value)}\\b`),
  }
}
