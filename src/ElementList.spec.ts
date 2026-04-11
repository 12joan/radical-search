import { describe, expect, it } from 'vitest'
import { Element } from './Element'
import { ElementList, type ElementListMatch } from './ElementList'

const one = new Element({ name: 'one', count: 1 })
const drop = new Element({ name: 'drop', count: 3 })
const two = new Element({ name: 'two', count: 2, subElements: [drop] })
const elementList = new ElementList([one, two])

describe('matchElement', () => {
  it('matches elements in the list', () => {
    expect(match('one')).toMatchObject({ element: one })
    expect(match('two')).toMatchObject({ element: two })
    expect(match('drop')).toMatchObject({ element: two })
    expect(match('three')).toBeNull()
  })

  it('does not match elements that have been fully used', () => {
    expect(match('one', 'one')).toBeNull()
    expect(match('two', 'one')).toMatchObject({ element: one })
    expect(match('two', 'two')).toMatchObject({ element: two })
    expect(match('two', 'two', 'two')).toBeNull()
    expect(match('drop', 'drop', 'drop', 'drop', 'drop', 'drop')).toMatchObject(
      { element: two }
    )
    expect(
      match('drop', 'drop', 'drop', 'drop', 'drop', 'drop', 'drop')
    ).toBeNull()
  })
})

function match(...queries: string[]) {
  return queries.reduce<ElementListMatch | null>(
    (previousResult, query, index) => {
      const result = elementList.matchElement(query, {
        previousState: previousResult?.newMatchState,
      })

      if (index < queries.length - 1 && !result)
        throw new Error(
          `Got null result on query with index ${index}. Only the last query is allowed to return null.`
        )

      return result
    },
    null
  )
}
