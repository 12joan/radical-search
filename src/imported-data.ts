import { Element } from './Element'
import { ElementList } from './ElementList'
import { Kanji } from './Kanji'
import rawKanjiData from './data/kanji.json'
import rawElementsData from './data/elements.json'
import { parseTokenWithCount } from './utils'

interface RawKanjiEntry {
  id?: string
  kanji?: string
  kw?: string
  elT?: string
}

interface ElementData {
  elements?: string[]
  synonyms?: string[]
  wkNames?: string[]
}

const rawKanjiEntries = rawKanjiData as RawKanjiEntry[]

const elementDataByName = rawElementsData as Record<
  string,
  ElementData | undefined
>

const elementCache = new Map<string, Element>()

export const kanji: Kanji[] = rawKanjiEntries.flatMap(rawKanjiEntry => {
  const { kanji: char, kw: englishName, elT = '' } = rawKanjiEntry
  if (!char || !englishName) return []
  const elements = parseElementTree(elT)
  return new Kanji({ char, englishName, elements })
})

function parseElementTree(elT: string): ElementList {
  const rawElements = unique(
    elT
      .replaceAll(/[a-z]{1,2}\(|\)/g, '')
      .split(', ')
      .filter(e => e.length)
  )

  return new ElementList(
    rawElements.flatMap(rawElement => parseElement(rawElement) ?? [])
  )
}

function parseElement(rawElement: string): Element | null {
  const cached = elementCache.get(rawElement)
  if (cached) return cached

  const parsedToken = parseTokenWithCount(rawElement)
  if (!parsedToken) return null
  const { token: name, count } = parsedToken

  const elementData: ElementData = Object.hasOwn(elementDataByName, name)
    ? (elementDataByName[name] ?? {})
    : {}

  const {
    elements: rawSubElements = [],
    wkNames = [],
    synonyms = [],
  } = elementData

  const element = new Element({
    name,
    count,
    wkNames,
    synonyms,
    subElements: rawSubElements.flatMap(e => parseElement(e) ?? []),
  })

  elementCache.set(rawElement, element)
  return element
}

function unique<T>(xs: T[]) {
  return Array.from(new Set(xs))
}
