import type { Element, ElementMatch, ElementMatchState } from './Element'

export interface ElementListMatch extends Omit<ElementMatch, 'newMatchState'> {
  newMatchState: ElementListMatchState
}

export interface ElementListMatchState {
  /** @private */
  elementMatchStates: Map<Element, ElementMatchState>
}

export class ElementList {
  protected elements: Element[]

  constructor(elements: Element[]) {
    this.elements = elements
  }

  get displayElements() {
    return this.elements.map(e => e.toString())
  }

  get deepElementCount() {
    return this.elements.reduce((sum, e) => sum + e.deepElementCount, 0)
  }

  toArray() {
    return this.elements
  }

  matchElement(
    query: string,
    options: { previousState?: ElementListMatchState } = {}
  ): ElementListMatch | null {
    const { previousState } = options
    const { elementMatchStates = new Map() } = previousState ?? {}

    const matches = this.elements.flatMap(
      element =>
        element.match(query, {
          previousState: elementMatchStates.get(element),
        }) ?? []
    )
    if (!matches.length) return null

    const maxScore = Math.max(...matches.map(m => m.score))
    const bestMatch = matches.find(m => m.score === maxScore) ?? null
    if (!bestMatch) return null

    const { newMatchState, ...matchData } = bestMatch
    elementMatchStates.set(matchData.element, newMatchState)

    return {
      ...matchData,
      newMatchState: { elementMatchStates },
    }
  }
}
