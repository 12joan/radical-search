import { describe, expect, it } from 'vitest'
import { Element } from './Element'

const element = new Element({
  name: 'someelement',
  count: 2,
  wkNames: ['some radical', 'another radical'],
  synonyms: ['another radical'],
  subElements: [new Element({ name: 'subelement' })],
})

describe('match', () => {
  it('matches any matchable string', () => {
    expect(match('someelement')).toBe('someelement')
    expect(match('someelement is what we are looking for')).toBe('someelement')
    expect(match('some radical radical')).toBe('some radical')
    expect(match('another radical here')).toBe('another radical')
    expect(match('subelement here')).toBe('subelement')
  })

  it('does not match except at the start', () => {
    expect(match('a someelement')).toBeNull()
    expect(match('a someelement is what we are looking for')).toBeNull()
  })

  it('does not match tokens with extra characters', () => {
    expect(match('someelements')).toBeNull()
    expect(match('someelements are here')).toBeNull()
  })

  it('uses prefix matching only at the end of the query', () => {
    expect(match('som')).toBe('som')
    expect(match('som is what we are looking for')).toBeNull()
  })

  it('matches individual words', () => {
    expect(match('some thing seems wrong here')).toBe('some')
    expect(match('something seems wrong here')).toBeNull()
    expect(match('another query')).toBe('another')
    expect(match('anot')).toBe('anot')
    expect(match('anot her')).toBeNull()
  })
})

function match(query: string) {
  return element.match(query)?.value ?? null
}
