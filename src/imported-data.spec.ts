import { expect, it } from 'vitest'
import { kanji } from './imported-data'
import type { Element } from './Element'

it('parses element tree', () => {
  expect(getKanjiElements('所')).toEqual([
    'door',
    'ceiling',
    'flag',
    'mouth',
    'drop',
    'axe',
    'dragging',
    'street',
  ])
})

it('adds synonyms and wkNames to elements', () => {
  expect(findElement('wand')).toMatchObject({
    synonyms: ['magic wand', 'augury'],
    wkNames: ['toe'],
  })
})

function getKanjiElements(char: string) {
  const k = kanji.find(k => k.char === char)
  if (!k) throw new Error(`Could not find ${k}`)
  return flattenSubElements(k.elements.toArray()).map(e => e.name)
}

function flattenSubElements(elements: Element[]): Element[] {
  return elements.flatMap(element => [
    element,
    ...flattenSubElements(element.subElements),
  ])
}

function findElement(name: string) {
  for (const k of kanji) {
    const element = k.elements.toArray().find(e => e.name === name)
    if (element) return element
  }
  throw new Error(`Cannot find ${name}`)
}
