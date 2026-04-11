import { describe, expect, it } from 'vitest'
import { Element } from './Element'
import { ElementList } from './ElementList'
import { Kanji } from './Kanji'

const one = new Element({ name: 'one', count: 1 })
const two = new Element({ name: 'two', count: 2, synonyms: ['multiple words'] })

const kanji = new Kanji({
  char: '?',
  englishName: 'Huh?',
  elements: new ElementList([one, two]),
})

describe('match', () => {
  it('matches if an element exists for every query token', () => {
    expect(kanji.match('one')).toBeTruthy()
    expect(kanji.match('two')).toBeTruthy()
    expect(kanji.match('multiple words')).toBeTruthy()
    expect(kanji.match('two two')).toBeTruthy()
    expect(kanji.match('one two multiple words')).toBeTruthy()
    expect(kanji.match('three')).toBeNull()
    expect(kanji.match('one one')).toBeNull()
  })
})
