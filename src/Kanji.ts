import type { ElementList, ElementListMatchState } from './ElementList'

export class Kanji {
  char: string
  englishName: string
  elements: ElementList

  constructor(options: {
    char: string
    englishName: string
    elements: ElementList
  }) {
    this.char = options.char
    this.englishName = options.englishName
    this.elements = options.elements
  }

  get displayElements() {
    return this.elements.displayElements
  }

  get deepElementCount() {
    return this.elements.deepElementCount
  }

  get href() {
    const encodedChar = encodeURIComponent(this.char)
    return `https://jisho.org/search/${encodedChar}`
  }

  match(query: string) {
    let remainingQuery = query
    const matchScores: number[] = []
    let previousState: ElementListMatchState | undefined = undefined

    while (remainingQuery.length) {
      const match = this.elements.matchElement(remainingQuery, {
        previousState,
      })
      if (!match) return null

      const { value, score, newMatchState } = match
      remainingQuery = remainingQuery.slice(value.length).trim()
      matchScores.push(score)
      previousState = newMatchState
    }

    const score =
      matchScores.reduce((sum, score) => sum + score, 0) / matchScores.length

    return { kanji: this, score }
  }
}
