import { expect, test } from 'vitest'
import { capitalise, expandCounts, parseTokenWithCount } from './utils'

test('parseTokenWithCount', () => {
  expect(parseTokenWithCount('test')).toEqual({ token: 'test', count: 1 })
  expect(parseTokenWithCount('test22')).toEqual({ token: 'test', count: 22 })
})

test('expandCounts', () => {
  expect(expandCounts('one two2 three3')).toBe('one two two three three three')
})

test('capitalise', () => {
  expect(capitalise('one two three')).toBe('One Two Three')
})
